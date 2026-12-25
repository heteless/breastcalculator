import { DurableObject } from 'cloudflare:workers';

const STARTING_TOTAL = 0;
const COOKIE = 'bc_site_heart';
const EEA_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH'
]);
const encoder = new TextEncoder();
const ID_PATTERN = /^[a-f0-9-]{36}$/;
const TOKEN_PATTERN = /^(?<id>[a-f0-9-]{36})\.(?<signature>[a-f0-9]{64})$/;

function json(data, status = 200, extra = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Vary': 'Cookie',
      ...extra
    }
  });
}

function hex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value) {
  return Uint8Array.from(value.match(/../g), part => Number.parseInt(part, 16));
}

function readCookie(request) {
  for (const item of (request.headers.get('Cookie') || '').split(';')) {
    const at = item.indexOf('=');
    if (at >= 0 && item.slice(0, at).trim() === COOKIE) return item.slice(at + 1).trim();
  }
  return '';
}

function makeCookie(token, request) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return COOKIE + '=' + token + '; Path=/api/hearts; Max-Age=31536000; HttpOnly; SameSite=Strict' + secure;
}

const ALLOWED_FIT_VOTES = new Set(['tight', 'true', 'loose']);
const ALLOWED_STYLE_SLUGS = new Set([
  'natori-feathers', 'wacoal-lacie', 'chantelle-norah', 'freya-fancies', 'panache-envy',
  'panache-jasmine', 'elomi-matilda', 'elomi-morgan', 'curvy-kate-victory', 'fantasie-illusion',
  'ewa-michalak-s', 'comexim-padded-plunge', 'goddess-keira', 'panache-sport-wired', 'shock-absorber-run',
  'brand-victorias-secret', 'brand-wacoal', 'brand-panache', 'brand-chantelle',
  'brand-skims', 'brand-thirdlove', 'brand-freya', 'brand-elomi',
  'brand-natori', 'brand-aerie', 'brand-savage-x-fenty', 'brand-lululemon'
]);

export class SiteHearts extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.db = ctx.storage.sql;
    ctx.storage.transactionSync(() => {
      this.db.exec('CREATE TABLE IF NOT EXISTS voters (id TEXT PRIMARY KEY)');
      this.db.exec('CREATE TABLE IF NOT EXISTS counter (id INTEGER PRIMARY KEY CHECK(id = 1), votes INTEGER NOT NULL, secret TEXT NOT NULL)');
      this.db.exec('CREATE TABLE IF NOT EXISTS fit_votes (style TEXT PRIMARY KEY, tight INTEGER NOT NULL DEFAULT 0, true_fit INTEGER NOT NULL DEFAULT 0, loose INTEGER NOT NULL DEFAULT 0)');
      this.db.exec('INSERT OR IGNORE INTO counter (id, votes, secret) VALUES (1, 0, ?)', hex(crypto.getRandomValues(new Uint8Array(32))));
    });
    this.signingKey = crypto.subtle.importKey(
      'raw', fromHex(this.db.exec('SELECT secret FROM counter WHERE id = 1').one().secret),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']
    );
  }

  async voter(request) {
    const token = TOKEN_PATTERN.exec(readCookie(request));
    if (!token) return null;
    const { id, signature } = token.groups;
    const valid = await crypto.subtle.verify('HMAC', await this.signingKey, fromHex(signature), encoder.encode(id));
    return valid && ID_PATTERN.test(id) ? id : null;
  }

  read(id) {
    const { votes } = this.db.exec('SELECT votes FROM counter WHERE id = 1').one();
    const liked = id ? this.db.exec('SELECT 1 AS liked FROM voters WHERE id = ?', id).toArray().length === 1 : false;
    return { count: STARTING_TOTAL + votes, liked };
  }

  readFitFeedback() {
    const out = {};
    for (const row of this.db.exec('SELECT style, tight, true_fit, loose FROM fit_votes').toArray()) {
      out[row.style] = { tight: row.tight, true: row.true_fit, loose: row.loose };
    }
    return out;
  }

  async fetch(request) {
    const reqUrl = new URL(request.url);
    if (reqUrl.pathname === '/api/fit-feedback') {
      if (request.method === 'GET') return json(this.readFitFeedback());
      let body;
      try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
      const style = String(body?.style || '');
      const vote = String(body?.vote || '');
      if (!ALLOWED_STYLE_SLUGS.has(style) || !ALLOWED_FIT_VOTES.has(vote)) {
        return json({ error: 'Invalid style or vote' }, 400);
      }
      const col = vote === 'tight' ? 'tight' : (vote === 'loose' ? 'loose' : 'true_fit');
      this.ctx.storage.transactionSync(() => {
        this.db.exec('INSERT OR IGNORE INTO fit_votes (style, tight, true_fit, loose) VALUES (?, 0, 0, 0)', style);
        this.db.exec(`UPDATE fit_votes SET ${col} = ${col} + 1 WHERE style = ?`, style);
      });
      return json({ style, counts: this.readFitFeedback()[style] });
    }
    const id = await this.voter(request);
    if (request.method === 'GET') return json(this.read(id));
    if (!id) {
      // Issue the browser identifier only after the first explicit interaction.
      const voter = crypto.randomUUID();
      const signature = await crypto.subtle.sign('HMAC', await this.signingKey, encoder.encode(voter));
      return json(this.read(null), 202, { 'Set-Cookie': makeCookie(voter + '.' + hex(new Uint8Array(signature)), request) });
    }
    return this.ctx.storage.transactionSync(() => {
      const inserted = this.db.exec('INSERT OR IGNORE INTO voters (id) VALUES (?) RETURNING id', id).toArray();
      if (inserted.length) this.db.exec('UPDATE counter SET votes = votes + 1 WHERE id = 1');
      return json(this.read(id));
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (/^\/(?:tools\/breast-expansion-calculator|specials\/expansion-evidence)(?:\/.*|\.html)?$/i.test(url.pathname)) {
      return new Response('410 Gone — This legacy URL has been permanently retired.', {
        status: 410,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'public, max-age=86400'
        }
      });
    }
    if (url.pathname === '/embed/bra-size-widget/' || url.pathname === '/embed/bra-size-widget') {
      const widget = await env.ASSETS.fetch(request);
      if (!widget.ok) return widget;
      const headers = new Headers(widget.headers);
      headers.delete('X-Frame-Options');
      headers.set('Cache-Control', 'public, no-cache, must-revalidate');
      headers.set('Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; form-action 'self'; base-uri 'self'; frame-ancestors *");
      return new Response(widget.body, { status: widget.status, statusText: widget.statusText, headers });
    }
    if (url.pathname === '/bra-size-card/' || url.pathname === '/bra-size-card') {
      const card = await env.ASSETS.fetch(request);
      if (!card.ok || !card.headers.get('Content-Type')?.includes('text/html')) return card;
      const headers = new Headers(card.headers);
      // Cloudflare otherwise injects its Web Analytics beacon at the edge.
      // The HTML carries no size values: the visitor's browser reads its fragment.
      headers.set('Cache-Control', 'public, max-age=0, no-transform');
      headers.set('Referrer-Policy', 'no-referrer');
      headers.set('Content-Security-Policy',
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'");
      headers.delete('Speculation-Rules');
      return new Response(card.body, { status: card.status, statusText: card.statusText, headers });
    }
    if (url.pathname === '/api/region') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, HEAD' });
      }
      const country = String(request.cf?.country || '').toUpperCase();
      const eea = !country || country === 'T1' || country === 'XX' ||
        request.cf?.isEUCountry === '1' || EEA_COUNTRIES.has(country);
      return json({ eea, country: country || 'XX' }, 200, { Vary: 'CF-IPCountry' });
    }
    if (url.pathname === '/api/fit-feedback') {
      if (request.method !== 'GET' && request.method !== 'POST') {
        return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
      }
      if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) {
        return json({ error: 'Origin not allowed' }, 403);
      }
      return env.HEARTS.getByName('site-counter').fetch(request);
    }
    if (url.pathname !== '/api/hearts') return env.ASSETS.fetch(request);
    if (request.method !== 'GET' && request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
    }
    if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) {
      return json({ error: 'Origin not allowed' }, 403);
    }
    return env.HEARTS.getByName('site-counter').fetch(request);
  }
};
