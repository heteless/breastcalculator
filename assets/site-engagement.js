/* Site-wide hearts and sharing of a calculator's canonical public link. */
(() => {
  'use strict';
  const panels = Array.from(document.querySelectorAll('[data-site-engagement]'));
  const dialog = document.querySelector('[data-share-dialog]');
  if (!dialog) return;
  const target = document.querySelector('[data-fit-result]');
  if (target) {
    const label = document.getElementById('size-us');
    const updateGuide = () => {
      const size = label.textContent.trim();
      target.replaceChildren();
      if (!/^(28|3[02468]|4[024])(AA?|B|C|D{1,3}|G)$/.test(size)) return;
      const guide = document.createElement('a');
      guide.href = '/bra-size-guide/' + size.toLowerCase() + '/';
      guide.textContent = size + ' fit guide and nearby sizes';
      target.append(guide);
    };
    new MutationObserver(updateGuide).observe(label,{childList:true,characterData:true,subtree:true});
    updateGuide();
  }

  const canonical = new URL(document.querySelector('link[rel="canonical"]')?.href || location.href);
  const publicUrl = new URL('https://breastcalculator.com');
  publicUrl.pathname = canonical.pathname;
  const share = { title: document.querySelector('main h1')?.textContent.trim() || document.title, url: publicUrl.href };
  const label = new Intl.NumberFormat('en-US');
  const shareText = encodeURIComponent(share.title);
  const shareUrl = encodeURIComponent(share.url);
  const ogMeta = document.querySelector('meta[property="og:image"]')?.content || 'https://breastcalculator.com/images/og/home.jpg';
  const shareTargets = {
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + shareUrl,
    x: 'https://twitter.com/intent/tweet?text=' + shareText + '&url=' + shareUrl,
    reddit: 'https://www.reddit.com/submit?url=' + shareUrl + '&title=' + shareText,
    pinterest: 'https://www.pinterest.com/pin/create/button/?url=' + shareUrl +
      '&media=' + encodeURIComponent(ogMeta) + '&description=' + shareText,
    whatsapp: 'https://api.whatsapp.com/send?text=' + encodeURIComponent(share.title + ' ' + share.url),
    email: 'mailto:?subject=' + shareText + '&body=' + shareUrl
  };

  let count = null;
  let liked = false;
  let saving = false;
  let loading;
  let initialized = false;
  let opener;
  const status = dialog.querySelector('[data-share-status]');
  const field = dialog.querySelector('[data-share-link]');
  const native = dialog.querySelector('[data-share-native]');

  function render() {
    for (const panel of panels) {
      const button = panel.querySelector('[data-heart]');
      button.setAttribute('aria-pressed', String(liked));
      button.setAttribute('aria-label', liked ? 'Site heart added' : 'Add a site heart');
      button.setAttribute('aria-busy', String(saving));
      button.disabled = saving || liked;
      panel.querySelector('[data-heart-count]').textContent = count === null ? '—' : label.format(count);
    }
  }

  function heartStatus(message) {
    for (const panel of panels) panel.querySelector('[data-heart-status]').textContent = message;
  }

  function update(value) {
    if (!Number.isSafeInteger(value.count) || value.count < 1998 || typeof value.liked !== 'boolean') {
      throw new Error('Invalid heart count');
    }
    count = count === null ? value.count : Math.max(count, value.count);
    liked = liked || value.liked;
    render();
  }

  async function api(method = 'GET') {
    const result = await fetch('/api/hearts', {
      method, credentials: 'same-origin', cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8500)
    });
    if (!result.ok) throw new Error('Heart counter is unavailable');
    return { value: await result.json(), issued: result.status === 202 };
  }

  function loadCount() {
    if (initialized || loading || saving) return loading;
    loading = api().then(({ value }) => {
      update(value);
      initialized = true;
    }).catch(() => {
      if (!saving) heartStatus('Heart count temporarily unavailable.');
    }).finally(() => {
      loading = undefined;
    });
    return loading;
  }

  async function addHeart() {
    if (saving || liked) return;
    saving = true;
    heartStatus('');
    render();
    try {
      // One extra request on a new browser confirms it accepted the cookie.
      const before = loading;
      if (before) await before;
      let result = await api('POST');
      if (result.issued) result = await api('POST');
      if (result.issued || !result.value.liked) {
        heartStatus('Allow this site’s cookies to add a heart.');
        return;
      }
      update(result.value);
      initialized = true;
      heartStatus('Heart added. Thank you! If this helped, share it with a friend.');
    } catch {
      heartStatus('Could not confirm your heart. Try again.');
    } finally {
      saving = false;
      render();
    }
  }

  function openShare(source) {
    opener = source;
    status.textContent = '';
    field.value = share.url;
    dialog.showModal();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(share.url);
      status.textContent = 'Link copied.';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Select and copy the link above.';
    }
  }

  dialog.querySelectorAll('[data-share-platform]').forEach(link => {
    link.href = shareTargets[link.dataset.sharePlatform];
  });
  native.hidden = typeof navigator.share !== 'function' || (navigator.canShare && !navigator.canShare(share));
  native.addEventListener('click', async () => {
    try {
      await navigator.share(share);
      dialog.close();
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Device sharing is unavailable. Copy the link or choose a platform.';
    }
  });
  dialog.querySelector('[data-share-copy]').addEventListener('click', copyLink);
  dialog.addEventListener('close', () => opener?.focus());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  document.querySelectorAll('[data-share-open]').forEach(button => {
    button.addEventListener('click', () => openShare(button));
  });

  // Lazy-load Atelier Fit Passport (PNG + QR + Engineering Summary) on calculator pages only
  if (document.querySelector('[data-brand-calc],[data-depth-ratio-tool],[data-precision-mode],[data-cm-tool],[data-maternity-tool],[data-bralette-tool],[data-region-conv],[data-teen-tool],[data-swim-tool],[data-strapless-tool],[data-specialty-tool],[data-fit-tool],#weightForm,#unitToggle') &&
      !document.querySelector('script[src*="/assets/fit-passport-share.js"]')) {
    const fp = document.createElement('script');
    fp.src = '/assets/fit-passport-share.js';
    fp.defer = true;
    document.head.appendChild(fp);
  }

  if (!panels.length || document.documentElement.hasAttribute('data-static-site')) return;
  for (const panel of panels) {
    if (!panel.querySelector('.site-share-invite')) {
      const invite = document.createElement('p');
      invite.className = 'site-share-invite';
      invite.textContent = panel.closest('#size-result, #result, #resultModal')
        ? 'Found this helpful? Share it with a friend — only the page link is sent.'
        : 'Enjoyed this guide? Share it with a friend who might find it helpful.';
      panel.prepend(invite);
    }
    panel.querySelector('[data-heart]').addEventListener('click', addHeart);
    // Calculator results open during a smooth scroll. Load when the result
    // opens as well as when the panel enters the viewport.
    const result = panel.closest('#size-result, #result, #resultModal');
    if (result) {
      const revealed = () => result.id === 'size-result' ? !result.hidden : result.classList.contains('show');
      const watcher = new MutationObserver(() => {
        if (revealed()) {
          loadCount();
          watcher.disconnect();
        }
      });
      if (revealed()) loadCount();
      else watcher.observe(result, { attributes:true, attributeFilter:['hidden', 'class'] });
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        loadCount();
        observer.disconnect();
      }
    }, { rootMargin: '80px' });
    panels.forEach(panel => observer.observe(panel));
  } else loadCount();
})();
