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

  const langKey = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  const I18N = {
    en: {
      locale: 'en-US',
      shareBtn: 'Share',
      heartNote: 'Site-wide hearts · starts at 1,998',
      addHeart: 'Add a site heart',
      heartAddedLabel: 'Site heart added',
      unavailable: 'Heart count temporarily unavailable.',
      cookiesNeeded: 'Allow this site’s cookies to add a heart.',
      heartThanks: 'Heart added. Thank you! If this helped, share it with a friend.',
      retry: 'Could not confirm your heart. Try again.',
      copied: 'Link copied.',
      selectCopy: 'Select and copy the link above.',
      nativeErr: 'Device sharing is unavailable. Copy the link or choose a platform.',
      inviteTool: 'Found this helpful? Share it with a friend — only the page link is sent.',
      inviteGuide: 'Enjoyed this guide? Share it with a friend who might find it helpful.',
      dialogTitle: null,
      dialogLead: null,
      copyBtn: null
    },
    es: {
      locale: 'es-ES',
      shareBtn: 'Compartir',
      heartNote: 'Corazones del sitio · base 1.998',
      addHeart: 'Añadir un corazón al sitio',
      heartAddedLabel: 'Corazón añadido',
      unavailable: 'Contador temporalmente no disponible.',
      cookiesNeeded: 'Permite las cookies del sitio para añadir un corazón.',
      heartThanks: '¡Gracias por tu corazón! Si te ayudó, compártelo con una amiga.',
      retry: 'No se pudo confirmar. Inténtalo de nuevo.',
      copied: 'Enlace copiado.',
      selectCopy: 'Selecciona y copia el enlace de arriba.',
      nativeErr: 'No se pudo abrir el menú de compartir. Copia el enlace abajo.',
      inviteTool: '¿Te resultó útil? Compártelo con una amiga — solo se envía el enlace.',
      inviteGuide: '¿Te resultó útil esta calculadora? Compártela con una amiga.',
      dialogTitle: 'Compartir esta calculadora',
      dialogLead: 'Solo se comparte el enlace de la página. Tus medidas siguen siendo privadas.',
      copyBtn: 'Copiar enlace'
    },
    fr: {
      locale: 'fr-FR',
      shareBtn: 'Partager',
      heartNote: 'Cœurs du site · base 1 998',
      addHeart: 'Ajouter un cœur au site',
      heartAddedLabel: 'Cœur ajouté',
      unavailable: 'Compteur temporairement indisponible.',
      cookiesNeeded: 'Autorisez les cookies du site pour ajouter un cœur.',
      heartThanks: 'Merci pour votre cœur ! Si cet outil vous a aidée, partagez-le.',
      retry: 'Impossible de confirmer. Veuillez réessayer.',
      copied: 'Lien copié.',
      selectCopy: 'Sélectionnez et copiez le lien ci-dessus.',
      nativeErr: 'Le partage natif est indisponible. Copiez le lien ci-dessous.',
      inviteTool: 'Cet outil vous a aidée ? Partagez-le — seul le lien est envoyé.',
      inviteGuide: 'Ce calculateur vous a été utile ? Partagez-le avec une amie.',
      dialogTitle: 'Partager ce calculateur',
      dialogLead: 'Seul le lien de la page est partagé. Vos mesures restent strictement privées.',
      copyBtn: 'Copier le lien'
    },
    de: {
      locale: 'de-DE',
      shareBtn: 'Teilen',
      heartNote: 'Herzen der Seite · Start bei 1.998',
      addHeart: 'Ein Herz hinzufügen',
      heartAddedLabel: 'Herz hinzugefügt',
      unavailable: 'Zähler vorübergehend nicht verfügbar.',
      cookiesNeeded: 'Bitte Cookies erlauben, um ein Herz zu vergeben.',
      heartThanks: 'Vielen Dank! Wenn der Rechner geholfen hat, teile ihn gern.',
      retry: 'Konnte nicht bestätigt werden. Bitte erneut versuchen.',
      copied: 'Link kopiert.',
      selectCopy: 'Bitte den Link oben auswählen und kopieren.',
      nativeErr: 'Direktes Teilen nicht verfügbar. Bitte Link kopieren.',
      inviteTool: 'War das hilfreich? Teile den Link — deine Maße bleiben privat.',
      inviteGuide: 'Hat dir dieser Rechner geholfen? Teile ihn gern weiter.',
      dialogTitle: 'Diesen Rechner teilen',
      dialogLead: 'Es wird nur der Seitenlink geteilt. Deine Maße bleiben lokal auf deinem Gerät.',
      copyBtn: 'Link kopieren'
    },
    pt: {
      locale: 'pt-BR',
      shareBtn: 'Compartilhar',
      heartNote: 'Corações do site · início em 1.998',
      addHeart: 'Adicionar um coração',
      heartAddedLabel: 'Coração adicionado',
      unavailable: 'Contador temporariamente indisponível.',
      cookiesNeeded: 'Permita os cookies do site para enviar um coração.',
      heartThanks: 'Obrigada pelo carinho! Se ajudou, compartilhe com uma amiga.',
      retry: 'Não foi possível confirmar. Tente novamente.',
      copied: 'Link copiado.',
      selectCopy: 'Selecione e copie o link acima.',
      nativeErr: 'Compartilhamento indisponível. Copie o link abaixo.',
      inviteTool: 'Achou útil? Compartilhe com uma amiga — só o link é enviado.',
      inviteGuide: 'Esta calculadora ajudou você? Compartilhe com uma amiga.',
      dialogTitle: 'Compartilhar esta calculadora',
      dialogLead: 'Apenas o link da página é compartilhado. Suas medidas continuam privadas.',
      copyBtn: 'Copiar link'
    },
    ja: {
      locale: 'ja-JP',
      shareBtn: '共有',
      heartNote: 'サイトの応援ハート・1,998から加算',
      addHeart: 'サイトにハートを送る',
      heartAddedLabel: 'ハートを送信済み',
      unavailable: '現在ハート数を取得できません。',
      cookiesNeeded: 'ハートを送るにはサイトのCookieを許可してください。',
      heartThanks: 'ありがとうございます！役立ったらぜひお友達にも共有してください。',
      retry: '送信を確認できませんでした。もう一度お試しください。',
      copied: 'リンクをコピーしました。',
      selectCopy: '上のリンクを選択してコピーしてください。',
      nativeErr: '端末の共有機能が利用できません。リンクをコピーしてください。',
      inviteTool: '役立ちましたか？ページリンクのみを安全に共有できます。',
      inviteGuide: 'この計算ツールが役立ったら、ぜひお友達にも共有してください。',
      dialogTitle: 'この計算ツールを共有',
      dialogLead: '共有されるのはページのURLのみです。入力した数値は一切送信されません。',
      copyBtn: 'リンクをコピー'
    }
  };
  const tr = I18N[langKey] || I18N.en;

  const canonical = new URL(document.querySelector('link[rel="canonical"]')?.href || location.href);
  const publicUrl = new URL('https://breastcalculator.com');
  publicUrl.pathname = canonical.pathname;
  const share = { title: document.querySelector('main h1')?.textContent.trim() || document.title, url: publicUrl.href };
  const label = new Intl.NumberFormat(tr.locale);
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
      button.setAttribute('aria-label', liked ? tr.heartAddedLabel : tr.addHeart);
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
      if (!saving) heartStatus(tr.unavailable);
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
        heartStatus(tr.cookiesNeeded);
        return;
      }
      update(result.value);
      initialized = true;
      heartStatus(tr.heartThanks);
    } catch {
      heartStatus(tr.retry);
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
      status.textContent = tr.copied;
    } catch {
      field.focus();
      field.select();
      status.textContent = tr.selectCopy;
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
      if (error.name !== 'AbortError') status.textContent = tr.nativeErr;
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

  const deferIdle = fn => {
    let ran = false;
    const go = () => { if (ran) return; ran = true; fn(); };
    ['pointerdown', 'touchstart', 'keydown', 'scroll', 'mousemove'].forEach(ev => {
      window.addEventListener(ev, go, { once: true, passive: true });
    });
    window.addEventListener('load', () => setTimeout(go, 4500), { once: true });
  };

  deferIdle(() => {
    // Lazy-load Atelier Fit Passport (PNG + QR + Engineering Summary) on calculator pages only
    if (document.querySelector('[data-brand-calc],[data-depth-ratio-tool],[data-precision-mode],[data-cm-tool],[data-maternity-tool],[data-bralette-tool],[data-region-conv],[data-teen-tool],[data-swim-tool],[data-strapless-tool],[data-specialty-tool],[data-fit-tool],#weightForm,#unitToggle') &&
        !document.querySelector('script[src*="/assets/fit-passport-share.js"]')) {
      const fp = document.createElement('script');
      fp.src = '/assets/fit-passport-share.js';
      fp.defer = true;
      document.head.appendChild(fp);
    }

    if (tr.dialogTitle) {
      const dlgH = dialog.querySelector('h2');
      if (dlgH) dlgH.textContent = tr.dialogTitle;
    }
    if (tr.dialogLead) {
      const dlgP = dialog.querySelector('p');
      if (dlgP) dlgP.textContent = tr.dialogLead;
    }
    if (tr.copyBtn) {
      const cBtn = dialog.querySelector('[data-share-copy]');
      if (cBtn) cBtn.textContent = tr.copyBtn;
    }

    if (!panels.length || document.documentElement.hasAttribute('data-static-site')) return;
    for (const panel of panels) {
      const shareSpan = panel.querySelector('[data-share-open] span');
      if (shareSpan && langKey !== 'en') shareSpan.textContent = tr.shareBtn;
      const noteEl = panel.querySelector('.site-heart-note');
      if (noteEl && langKey !== 'en') noteEl.textContent = tr.heartNote;
      if (!panel.querySelector('.site-share-invite')) {
        const invite = document.createElement('p');
        invite.className = 'site-share-invite';
        invite.textContent = panel.closest('#size-result, #result, #resultModal')
          ? tr.inviteTool
          : tr.inviteGuide;
        panel.prepend(invite);
      }
      panel.querySelector('[data-heart]').addEventListener('click', addHeart);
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
  });
})();
