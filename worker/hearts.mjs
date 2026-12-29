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
const QUIZ_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const QUIZ_CODE_RE = /^[A-Z2-9]{6}$/;
const QUIZ_ARCHETYPES = new Set(['round', 'teardrop', 'east-west', 'side-set', 'bell', 'athletic', 'asymmetric']);
const WISHLIST_THEMES = new Set(['champagne', 'bordeaux', 'midnight']);
const WISHLIST_CHARMS = new Set(['bow', 'champagne', 'rose', 'star', 'lace']);
const WISHLIST_PICKS = new Set([
  'natori-feathers', 'wacoal-awareness', 'wacoal-back-appeal', 'wacoal-minimizer',
  'panache-sport', 'wacoal-strapless', 'glamorise-wirefree', 'kindred-nursing'
]);

function cleanShortText(raw, maxLen) {
  return String(raw || '')
    .replace(/[<>&"'`\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}
const QUIZ_ALLOWED_ANSWERS = [
  new Set(['round', 'teardrop', 'bell', 'athletic', 'asymmetric']),
  new Set(['center', 'eastwest', 'sideset', 'even']),
  new Set(['minimal', 'classic', 'free', 'active', 'creative']),
  new Set(['poised', 'warm', 'calm', 'intuitive']),
  new Set(['smooth', 'center', 'lift', 'flex'])
];

function cleanDisplayName(raw) {
  return String(raw || '')
    .replace(/[<>&"'`\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}

function makeQuizCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let out = '';
  for (let i = 0; i < 6; i++) out += QUIZ_ALPHABET[bytes[i] % QUIZ_ALPHABET.length];
  return out;
}

function validateQuizAnswers(arr) {
  if (!Array.isArray(arr) || arr.length !== 5) return null;
  const out = [];
  for (let i = 0; i < 5; i++) {
    const v = String(arr[i] || '');
    if (!QUIZ_ALLOWED_ANSWERS[i].has(v)) return null;
    out.push(v);
  }
  return out;
}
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
      this.db.exec('CREATE TABLE IF NOT EXISTS quiz_challenges (code TEXT PRIMARY KEY, creator TEXT NOT NULL, archetype TEXT NOT NULL, answers TEXT NOT NULL, created_at INTEGER NOT NULL)');
      this.db.exec('CREATE TABLE IF NOT EXISTS quiz_scores (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, player TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, created_at INTEGER NOT NULL)');
      this.db.exec('CREATE INDEX IF NOT EXISTS idx_quiz_scores_code ON quiz_scores(code, score DESC, created_at ASC)');
      this.db.exec('CREATE TABLE IF NOT EXISTS wishlists (code TEXT PRIMARY KEY, owner TEXT NOT NULL, theme TEXT NOT NULL, size_hint TEXT NOT NULL, picks TEXT NOT NULL, created_at INTEGER NOT NULL)');
      this.db.exec('CREATE TABLE IF NOT EXISTS wishlist_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, author TEXT NOT NULL, charm TEXT NOT NULL, note TEXT NOT NULL, created_at INTEGER NOT NULL)');
      this.db.exec('CREATE INDEX IF NOT EXISTS idx_wishlist_notes_code ON wishlist_notes(code, created_at DESC)');
      this.db.exec('CREATE TABLE IF NOT EXISTS iq_rooms (code TEXT PRIMARY KEY, creator TEXT NOT NULL, created_at INTEGER NOT NULL)');
      this.db.exec('CREATE TABLE IF NOT EXISTS iq_scores (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, player TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, created_at INTEGER NOT NULL)');
      this.db.exec('CREATE INDEX IF NOT EXISTS idx_iq_scores_code ON iq_scores(code, score DESC, created_at ASC)');
      this.db.exec('CREATE TABLE IF NOT EXISTS fit_polls (code TEXT PRIMARY KEY, size_a TEXT NOT NULL, size_b TEXT NOT NULL, shape TEXT NOT NULL, note TEXT NOT NULL, votes_a INTEGER NOT NULL DEFAULT 0, votes_b INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)');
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

  readQuizScores(code) {
    return this.db.exec(
      'SELECT player, score, total, created_at FROM quiz_scores WHERE code = ? ORDER BY score DESC, created_at ASC LIMIT 50',
      code
    ).toArray();
  }

  readWishlistNotes(code) {
    return this.db.exec(
      'SELECT author, charm, note, created_at FROM wishlist_notes WHERE code = ? ORDER BY created_at DESC LIMIT 50',
      code
    ).toArray();
  }

  handleWishlist(request, reqUrl) {
    if (request.method === 'GET') {
      const code = String(reqUrl.searchParams.get('code') || '').toUpperCase().trim();
      if (!QUIZ_CODE_RE.test(code)) return json({ error: 'Invalid wishlist code' }, 400);
      const rows = this.db.exec('SELECT code, owner, theme, size_hint, picks, created_at FROM wishlists WHERE code = ?', code).toArray();
      if (!rows.length) return json({ error: 'Wishlist not found' }, 404);
      const row = rows[0];
      return json({
        code: row.code,
        owner: row.owner,
        theme: row.theme,
        sizeHint: row.size_hint,
        picks: JSON.parse(row.picks),
        notes: this.readWishlistNotes(code)
      });
    }
    return request.json().catch(() => null).then((body) => {
      if (!body || typeof body !== 'object') return json({ error: 'Invalid JSON' }, 400);
      if (body.action === 'create') {
        const owner = cleanDisplayName(body.owner);
        const theme = WISHLIST_THEMES.has(String(body.theme || '')) ? String(body.theme) : 'champagne';
        const sizeHint = cleanShortText(body.sizeHint, 12).replace(/[^a-zA-Z0-9 /+-]/g, '');
        const rawPicks = Array.isArray(body.picks) ? body.picks : [];
        const picks = [...new Set(rawPicks.map(String).filter(p => WISHLIST_PICKS.has(p)))].slice(0, 6);
        if (!owner || !picks.length) return json({ error: 'Invalid wishlist payload' }, 400);
        let code = '';
        for (let i = 0; i < 6; i++) {
          const cand = makeQuizCode();
          if (!this.db.exec('SELECT 1 FROM wishlists WHERE code = ?', cand).toArray().length) {
            code = cand;
            break;
          }
        }
        if (!code) return json({ error: 'Could not allocate code' }, 503);
        this.db.exec(
          'INSERT INTO wishlists (code, owner, theme, size_hint, picks, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          code, owner, theme, sizeHint, JSON.stringify(picks), Date.now()
        );
        return json({ code, owner, theme, sizeHint, picks, notes: [] }, 201);
      }
      if (body.action === 'note') {
        const code = String(body.code || '').toUpperCase().trim();
        const author = cleanDisplayName(body.author);
        const charm = WISHLIST_CHARMS.has(String(body.charm || '')) ? String(body.charm) : 'bow';
        const note = cleanShortText(body.note, 160);
        if (!QUIZ_CODE_RE.test(code) || !author || !note) return json({ error: 'Invalid note payload' }, 400);
        const rows = this.db.exec('SELECT code FROM wishlists WHERE code = ?', code).toArray();
        if (!rows.length) return json({ error: 'Wishlist not found' }, 404);
        const countRow = this.db.exec('SELECT COUNT(*) AS n FROM wishlist_notes WHERE code = ?', code).one();
        if (countRow.n < 100) {
          this.db.exec(
            'INSERT INTO wishlist_notes (code, author, charm, note, created_at) VALUES (?, ?, ?, ?, ?)',
            code, author, charm, note, Date.now()
          );
        }
        return json({ code, notes: this.readWishlistNotes(code) }, 201);
      }
      return json({ error: 'Unknown action' }, 400);
    });
  }

  handleQuiz(request, reqUrl) {
    if (request.method === 'GET') {
      const code = String(reqUrl.searchParams.get('code') || '').toUpperCase().trim();
      if (!QUIZ_CODE_RE.test(code)) return json({ error: 'Invalid challenge code' }, 400);
      const rows = this.db.exec('SELECT code, creator, archetype, created_at FROM quiz_challenges WHERE code = ?', code).toArray();
      if (!rows.length) return json({ error: 'Challenge not found' }, 404);
      const row = rows[0];
      return json({
        code: row.code,
        creator: row.creator,
        archetype: row.archetype,
        scores: this.readQuizScores(code)
      });
    }
    return request.json().catch(() => null).then((body) => {
      if (!body || typeof body !== 'object') return json({ error: 'Invalid JSON' }, 400);
      if (body.action === 'create') {
        const creator = cleanDisplayName(body.creator);
        const archetype = String(body.archetype || '');
        const answers = validateQuizAnswers(body.answers);
        if (!creator || !QUIZ_ARCHETYPES.has(archetype) || !answers) {
          return json({ error: 'Invalid challenge payload' }, 400);
        }
        let code = '';
        for (let i = 0; i < 6; i++) {
          const cand = makeQuizCode();
          if (!this.db.exec('SELECT 1 FROM quiz_challenges WHERE code = ?', cand).toArray().length) {
            code = cand;
            break;
          }
        }
        if (!code) return json({ error: 'Could not allocate code' }, 503);
        const now = Date.now();
        this.db.exec(
          'INSERT INTO quiz_challenges (code, creator, archetype, answers, created_at) VALUES (?, ?, ?, ?, ?)',
          code, creator, archetype, JSON.stringify(answers), now
        );
        return json({ code, creator, archetype, scores: [] }, 201);
      }
      if (body.action === 'submit') {
        const code = String(body.code || '').toUpperCase().trim();
        const player = cleanDisplayName(body.player);
        const guesses = validateQuizAnswers(body.guesses);
        if (!QUIZ_CODE_RE.test(code) || !player || !guesses) {
          return json({ error: 'Invalid submission payload' }, 400);
        }
        const rows = this.db.exec('SELECT creator, archetype, answers FROM quiz_challenges WHERE code = ?', code).toArray();
        if (!rows.length) return json({ error: 'Challenge not found' }, 404);
        const row = rows[0];
        const answers = JSON.parse(row.answers);
        const breakdown = answers.map((ans, idx) => ans === guesses[idx]);
        const score = breakdown.filter(Boolean).length;
        const total = answers.length;
        const countRow = this.db.exec('SELECT COUNT(*) AS n FROM quiz_scores WHERE code = ?', code).one();
        if (countRow.n < 500) {
          this.db.exec(
            'INSERT INTO quiz_scores (code, player, score, total, created_at) VALUES (?, ?, ?, ?, ?)',
            code, player, score, total, Date.now()
          );
        }
        return json({
          code,
          creator: row.creator,
          archetype: row.archetype,
          player,
          score,
          total,
          breakdown,
          scores: this.readQuizScores(code)
        });
      }
      return json({ error: 'Unknown action' }, 400);
    });
  }

  readIqScores(code) {
    return this.db.exec(
      'SELECT player, score, total, created_at FROM iq_scores WHERE code = ? ORDER BY score DESC, created_at ASC LIMIT 50',
      code
    ).toArray();
  }

  handleIq(request, reqUrl) {
    if (request.method === 'GET') {
      const code = String(reqUrl.searchParams.get('code') || '').toUpperCase().trim();
      if (!QUIZ_CODE_RE.test(code)) return json({ error: 'Invalid room code' }, 400);
      const rows = this.db.exec('SELECT code, creator, created_at FROM iq_rooms WHERE code = ?', code).toArray();
      if (!rows.length) return json({ error: 'Challenge room not found' }, 404);
      return json({ code: rows[0].code, creator: rows[0].creator, scores: this.readIqScores(code) });
    }
    return request.json().catch(() => null).then((body) => {
      if (!body || typeof body !== 'object') return json({ error: 'Invalid JSON' }, 400);
      const scoreNum = Math.max(0, Math.min(6, Math.round(Number(body.score) || 0)));
      if (body.action === 'create') {
        const creator = cleanDisplayName(body.creator);
        if (!creator) return json({ error: 'Name required' }, 400);
        let code = '';
        for (let i = 0; i < 6; i++) {
          const cand = makeQuizCode();
          if (!this.db.exec('SELECT 1 FROM iq_rooms WHERE code = ?', cand).toArray().length) { code = cand; break; }
        }
        if (!code) return json({ error: 'Could not allocate code' }, 503);
        const now = Date.now();
        this.db.exec('INSERT INTO iq_rooms (code, creator, created_at) VALUES (?, ?, ?)', code, creator, now);
        this.db.exec('INSERT INTO iq_scores (code, player, score, total, created_at) VALUES (?, ?, ?, 6, ?)', code, creator, scoreNum, now);
        return json({ code, creator, scores: this.readIqScores(code) }, 201);
      }
      if (body.action === 'submit') {
        const code = String(body.code || '').toUpperCase().trim();
        const player = cleanDisplayName(body.player);
        if (!QUIZ_CODE_RE.test(code) || !player) return json({ error: 'Invalid payload' }, 400);
        const rows = this.db.exec('SELECT creator FROM iq_rooms WHERE code = ?', code).toArray();
        if (!rows.length) return json({ error: 'Challenge room not found' }, 404);
        const countRow = this.db.exec('SELECT COUNT(*) AS n FROM iq_scores WHERE code = ?', code).one();
        if (countRow.n < 500) {
          this.db.exec('INSERT INTO iq_scores (code, player, score, total, created_at) VALUES (?, ?, ?, 6, ?)', code, player, scoreNum, Date.now());
        }
        return json({ code, creator: rows[0].creator, scores: this.readIqScores(code) }, 201);
      }
      return json({ error: 'Unknown action' }, 400);
    });
  }

  handlePoll(request, reqUrl) {
    const SIZE_RE = /^(2[6-9]|3[0-9]|4[0-9]|5[0-4])(AA|A|B|C|D|DD|DDD|E|F|FF|G|GG|H|HH|I|J|K)$/i;
    if (request.method === 'GET') {
      const code = String(reqUrl.searchParams.get('code') || '').toUpperCase().trim();
      if (!QUIZ_CODE_RE.test(code)) return json({ error: 'Invalid poll code' }, 400);
      const rows = this.db.exec('SELECT code, size_a, size_b, shape, note, votes_a, votes_b, created_at FROM fit_polls WHERE code = ?', code).toArray();
      if (!rows.length) return json({ error: 'Poll not found' }, 404);
      const r = rows[0];
      return json({ code: r.code, sizeA: r.size_a, sizeB: r.size_b, shape: r.shape, note: r.note, votesA: r.votes_a, votesB: r.votes_b });
    }
    return request.json().catch(() => null).then((body) => {
      if (!body || typeof body !== 'object') return json({ error: 'Invalid JSON' }, 400);
      if (body.action === 'create') {
        const sizeA = String(body.sizeA || '').toUpperCase().replace(/\s+/g, '');
        const sizeB = String(body.sizeB || '').toUpperCase().replace(/\s+/g, '');
        if (!SIZE_RE.test(sizeA) || !SIZE_RE.test(sizeB) || sizeA === sizeB) {
          return json({ error: 'Two distinct valid bra sizes required' }, 400);
        }
        const shape = cleanShortText(body.shape, 32) || 'Balanced';
        const note = cleanShortText(body.note, 140);
        let code = '';
        for (let i = 0; i < 6; i++) {
          const cand = makeQuizCode();
          if (!this.db.exec('SELECT 1 FROM fit_polls WHERE code = ?', cand).toArray().length) { code = cand; break; }
        }
        if (!code) return json({ error: 'Could not allocate poll code' }, 503);
        this.db.exec('INSERT INTO fit_polls (code, size_a, size_b, shape, note, votes_a, votes_b, created_at) VALUES (?, ?, ?, ?, ?, 0, 0, ?)', code, sizeA, sizeB, shape, note, Date.now());
        return json({ code, sizeA, sizeB, shape, note, votesA: 0, votesB: 0 }, 201);
      }
      if (body.action === 'vote') {
        const code = String(body.code || '').toUpperCase().trim();
        const choice = String(body.choice || '').toLowerCase();
        if (!QUIZ_CODE_RE.test(code) || (choice !== 'a' && choice !== 'b')) return json({ error: 'Invalid vote payload' }, 400);
        const rows = this.db.exec('SELECT code, size_a, size_b, shape, note, votes_a, votes_b FROM fit_polls WHERE code = ?', code).toArray();
        if (!rows.length) return json({ error: 'Poll not found' }, 404);
        const col = choice === 'a' ? 'votes_a' : 'votes_b';
        if ((rows[0].votes_a + rows[0].votes_b) < 50000) {
          this.db.exec(`UPDATE fit_polls SET ${col} = ${col} + 1 WHERE code = ?`, code);
        }
        const updated = this.db.exec('SELECT code, size_a, size_b, shape, note, votes_a, votes_b FROM fit_polls WHERE code = ?', code).one();
        return json({ code: updated.code, sizeA: updated.size_a, sizeB: updated.size_b, shape: updated.shape, note: updated.note, votesA: updated.votes_a, votesB: updated.votes_b });
      }
      return json({ error: 'Unknown action' }, 400);
    });
  }

  async fetch(request) {
    const reqUrl = new URL(request.url);
    if (reqUrl.pathname === '/api/poll') {
      return this.handlePoll(request, reqUrl);
    }
    if (reqUrl.pathname === '/api/iq') {
      return this.handleIq(request, reqUrl);
    }
    if (reqUrl.pathname === '/api/quiz') {
      return this.handleQuiz(request, reqUrl);
    }
    if (reqUrl.pathname === '/api/wishlist') {
      return this.handleWishlist(request, reqUrl);
    }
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
    if (url.pathname === '/api/fit-feedback' || url.pathname === '/api/quiz' || url.pathname === '/api/wishlist' || url.pathname === '/api/iq' || url.pathname === '/api/poll') {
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
