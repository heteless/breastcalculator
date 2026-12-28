(function () {
  'use strict';

  var API = '/api/wishlist';
  var BASE = 'https://breastcalculator.com';
  var PAGE_PATH = '/tools/lingerie-wishlist/';
  var STORAGE_KEY = 'bc_my_wishlist_v1';

  var CATALOG = {
    'natori-feathers': {
      brand: 'Natori',
      name: 'Feathers Contour Plunge Lace T-Shirt Bra',
      vibe: 'Featherlight French-lace plunge for shallow & everyday seamless drape',
      url: 'https://link.amazon/B0jfbWczF'
    },
    'wacoal-awareness': {
      brand: 'Wacoal',
      name: 'Awareness Unlined Full-Figure Underwire Bra (85567)',
      vibe: 'Signature unlined calla-lily jacquard with cushioned ergonomic support',
      url: 'https://link.amazon/B07BFYQQw'
    },
    'wacoal-back-appeal': {
      brand: 'Wacoal',
      name: 'Back Appeal Smoothing Underwire Bra (855303)',
      vibe: 'Micro-thin smoothing band designed for zero-line tailoring under silk',
      url: 'https://link.amazon/B06NuZXBJ'
    },
    'wacoal-minimizer': {
      brand: 'Wacoal',
      name: 'Visual Effects Minimizer Bra (857210)',
      vibe: 'Refined sheer-lace minimizer that streamlines button-down shirts',
      url: 'https://link.amazon/B0ep0sxFK'
    },
    'panache-sport': {
      brand: 'Panache',
      name: 'Power 5021 High-Impact Underwire Sports Bra',
      vibe: 'Encapsulated bounce control engineered for studio, running & D+ comfort',
      url: 'https://link.amazon/B06CnajCJ'
    },
    'wacoal-strapless': {
      brand: 'Wacoal',
      name: 'Red Carpet Convertible Strapless Bra (854119)',
      vibe: 'Stay-put evening architecture for off-shoulder & bridal necklines',
      url: 'https://link.amazon/B0d0C5t12'
    },
    'glamorise-wirefree': {
      brand: 'Glamorise',
      name: 'Full-Figure Wirefree Support Bra (#1003)',
      vibe: 'Zero-wire MagicLift comfort for relaxed weekends & travel days',
      url: 'https://link.amazon/B09zDWPGq'
    },
    'kindred-nursing': {
      brand: 'Kindred Bravely',
      name: 'Sublime Wireless Nursing & Pumping Bra',
      vibe: 'Ultra-soft stretch comfort crafted for motherhood & gentle support',
      url: 'https://link.amazon/B0b1UzTTe'
    }
  };

  var CHARM_LABELS = {
    bow: 'Silk Ribbon',
    champagne: 'Champagne Toast',
    rose: 'Dusty Rose',
    star: 'Golden Star',
    lace: 'Chantilly Lace'
  };

  var THEMES = {
    champagne: { label: 'Champagne Silk', bg1: '#fcf7f1', bg2: '#eedfd0', accent: '#8f4a53', ink: '#2f211b' },
    bordeaux: { label: 'Bordeaux Lace', bg1: '#fbf1f2', bg2: '#ecd3d6', accent: '#7b2835', ink: '#331c20' },
    midnight: { label: 'Midnight Atelier', bg1: '#231e24', bg2: '#332934', accent: '#d8b49b', ink: '#f8efe8' }
  };

  function el(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function clean(raw, max) {
    return String(raw || '').replace(/[<>&"'`\r\n\t]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  }

  function buildUrl(code, refTag) {
    var origin = (window.location && window.location.origin && window.location.origin.indexOf('http') === 0)
      ? window.location.origin
      : BASE;
    var q = '?w=' + encodeURIComponent(code) + (refTag ? '&ref=' + encodeURIComponent(refTag) : '');
    return origin + PAGE_PATH + q;
  }

  function drawWishlistStoryCard(data, shareUrl, btn) {
    var th = THEMES[data.theme] || THEMES.champagne;
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, th.bg1);
    grad.addColorStop(1, th.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(58, 58, 964, 1804);

    ctx.textAlign = 'center';
    ctx.fillStyle = th.accent;
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText('PARISIAN ATELIER WISHLIST', 540, 210);

    ctx.fillStyle = th.ink;
    ctx.font = '700 72px Georgia, serif';
    ctx.fillText(data.owner + '\'s Dream', 540, 360);
    ctx.fillText('Lingerie Edit', 540, 452);

    ctx.fillStyle = th.accent;
    ctx.font = '600 30px -apple-system, BlinkMacSystemFont, sans-serif';
    var subtitle = data.sizeHint
      ? 'Gift Hint: ' + data.sizeHint + '  ·  ' + data.picks.length + ' Curated Silhouettes'
      : data.picks.length + ' Curated Silhouettes  ·  Drop a Style Charm!';
    ctx.fillText(subtitle, 540, 540);

    // Curated list preview
    var y = 660;
    for (var i = 0; i < data.picks.length && i < 4; i++) {
      var item = CATALOG[data.picks[i]];
      if (!item) continue;
      ctx.fillStyle = data.theme === 'midnight' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.85)';
      ctx.fillRect(140, y, 800, 106);
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(140, y, 800, 106);
      ctx.fillStyle = th.ink;
      ctx.font = '700 28px Georgia, serif';
      ctx.fillText(item.brand + ' — ' + item.name.slice(0, 34), 540, y + 64);
      y += 130;
    }

    // Link Sticker Box
    var by = 1230;
    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(170, by, 740, 240);
    ctx.restore();
    ctx.fillStyle = th.accent;
    ctx.font = '700 32px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('DROP LINK STICKER HERE', 540, by + 115);
    ctx.fillStyle = th.ink;
    ctx.font = '400 26px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Leave a style note or shop a gift hint', 540, by + 168);

    ctx.fillStyle = th.accent;
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText('BREASTCALCULATOR.COM', 540, 1735);

    var fname = data.owner.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-parisian-wishlist-story.png';
    if (window.BCAtelierReceipt && window.BCAtelierReceipt.shareOrDownloadCanvas) {
      window.BCAtelierReceipt.shareOrDownloadCanvas(
        canvas,
        fname,
        data.owner + '\'s Parisian Lingerie Wishlist',
        'Leave a sweet style note on ' + data.owner + '\'s Parisian Lingerie Wishlist (or peek at gift hints):',
        shareUrl,
        btn,
        btn ? btn.textContent : 'Share 9:16 Story Card'
      );
    }
  }

  function renderNotesHtml(notes) {
    if (!notes || !notes.length) {
      return '<p class="wl-empty">No style charms yet. Share your link with besties or your partner to collect sweet notes!</p>';
    }
    return '<div class="wl-notes-grid">' + notes.map(function (n) {
      var charm = CHARM_LABELS[n.charm] || 'Silk Ribbon';
      return '<article class="wl-note-card">' +
        '<span class="wl-charm-tag">' + esc(charm) + '</span>' +
        '<p class="wl-note-body">&ldquo;' + esc(n.note) + '&rdquo;</p>' +
        '<p class="wl-note-author">— ' + esc(n.author) + '</p>' +
        '</article>';
    }).join('') + '</div>';
  }

  function renderPickCardsHtml(picks) {
    return picks.map(function (slug) {
      var item = CATALOG[slug];
      if (!item) return '';
      return '<article class="wl-item-card">' +
        '<span class="wl-item-brand">' + esc(item.brand) + '</span>' +
        '<h3>' + esc(item.name) + '</h3>' +
        '<p>' + esc(item.vibe) + '</p>' +
        '<a class="wl-shop-btn" href="' + item.url + '" target="_blank" rel="sponsored noopener noreferrer">Check on Amazon &rarr;</a>' +
        '</article>';
    }).join('');
  }

  function initCreator() {
    var selectedPicks = ['natori-feathers', 'wacoal-awareness', 'panache-sport'];
    var selectedTheme = 'champagne';

    var themeBtns = document.querySelectorAll('[data-wl-theme]');
    themeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        selectedTheme = b.getAttribute('data-wl-theme');
        themeBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });

    var pickBtns = document.querySelectorAll('[data-wl-pick]');
    function syncPickUI() {
      pickBtns.forEach(function (b) {
        var slug = b.getAttribute('data-wl-pick');
        b.setAttribute('aria-pressed', selectedPicks.indexOf(slug) !== -1 ? 'true' : 'false');
      });
    }
    pickBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var slug = b.getAttribute('data-wl-pick');
        var idx = selectedPicks.indexOf(slug);
        if (idx >= 0) {
          if (selectedPicks.length > 1) selectedPicks.splice(idx, 1);
        } else if (selectedPicks.length < 6) {
          selectedPicks.push(slug);
        }
        syncPickUI();
      });
    });
    syncPickUI();

    var form = el('wlCreateForm');
    var statusEl = el('wlStatus');
    var shareWrap = el('wlShareWrap');
    var urlInput = el('wlShareUrl');
    var copyBtn = el('wlCopyBtn');
    var storyBtn = el('wlStoryBtn');
    var waBtn = el('wlWaBtn');
    var ownerNotes = el('wlOwnerNotes');
    var refreshBtn = el('wlRefreshBtn');
    var activeBoard = null;
    var activeUrl = '';

    function showBoard(board, silent) {
      activeBoard = board;
      activeUrl = buildUrl(board.code, '');
      if (shareWrap) shareWrap.hidden = false;
      if (urlInput) urlInput.value = activeUrl;
      if (waBtn) {
        var txt = 'I made my Parisian Lingerie Wishlist! Drop a sweet style note on my board (or save it for gift hints): ' + buildUrl(board.code, 'wa');
        waBtn.href = 'https://wa.me/?text=' + encodeURIComponent(txt);
      }
      if (ownerNotes) ownerNotes.innerHTML = renderNotesHtml(board.notes || []);
      if (!silent && shareWrap) shareWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Restore saved board
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.code) {
        fetch(API + '?code=' + encodeURIComponent(saved.code))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (fresh) {
            if (fresh && fresh.code) showBoard(fresh, true);
          }).catch(function () {});
      }
    } catch (e) {}

    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var owner = clean(el('wlOwnerName') ? el('wlOwnerName').value : '', 24);
        var sizeHint = clean(el('wlSizeHint') ? el('wlSizeHint').value : '', 12);
        if (!owner) {
          if (statusEl) statusEl.textContent = 'Please enter your first name or nickname.';
          if (el('wlOwnerName')) el('wlOwnerName').focus();
          return;
        }
        if (statusEl) statusEl.textContent = 'Creating your Parisian Wishlist…';
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            owner: owner,
            theme: selectedTheme,
            sizeHint: sizeHint,
            picks: selectedPicks
          })
        })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
          .then(function (res) {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: res.code, owner: res.owner })); } catch (e) {}
            if (statusEl) statusEl.textContent = 'Wishlist ready! Share your link or 9:16 Story card below.';
            showBoard(res, false);
          })
          .catch(function () {
            if (statusEl) statusEl.textContent = 'Could not reach server right now. Please try again in a moment.';
          });
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!activeUrl) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(activeUrl).then(function () {
            copyBtn.textContent = 'Copied!';
            setTimeout(function () { copyBtn.textContent = 'Copy Wishlist Link'; }, 1800);
          }).catch(function () {});
        }
      });
    }
    if (storyBtn) {
      storyBtn.addEventListener('click', function () {
        if (activeBoard) drawWishlistStoryCard(activeBoard, activeUrl, storyBtn);
      });
    }
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        if (!activeBoard || !activeBoard.code) return;
        refreshBtn.textContent = 'Refreshing…';
        fetch(API + '?code=' + encodeURIComponent(activeBoard.code))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (fresh) {
            if (fresh && fresh.code && ownerNotes) ownerNotes.innerHTML = renderNotesHtml(fresh.notes || []);
          })
          .finally(function () { refreshBtn.textContent = 'Refresh Notes'; });
      });
    }
  }

  function initViewer(code) {
    var creatorSec = el('wlCreatorSection');
    var viewerSec = el('wlViewerSection');
    fetch(API + '?code=' + encodeURIComponent(code))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (board) {
        if (!board || !board.owner) {
          initCreator();
          return;
        }
        if (creatorSec) creatorSec.hidden = true;
        if (viewerSec) {
          viewerSec.hidden = false;
          viewerSec.setAttribute('data-theme', board.theme || 'champagne');
        }
        if (el('wlViewTitle')) el('wlViewTitle').textContent = board.owner + '\'s Parisian Lingerie Wishlist';
        if (el('wlViewMeta')) {
          el('wlViewMeta').textContent = board.sizeHint
            ? 'Optional Gift Size Hint: ' + board.sizeHint + ' · Curated ergonomic silhouettes'
            : 'Curated ergonomic silhouettes · Zero measurements shared';
        }
        if (el('wlViewPicks')) el('wlViewPicks').innerHTML = renderPickCardsHtml(board.picks || []);
        if (el('wlViewNotes')) el('wlViewNotes').innerHTML = renderNotesHtml(board.notes || []);

        var noteForm = el('wlNoteForm');
        var noteStatus = el('wlNoteStatus');
        if (noteForm) {
          noteForm.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var author = clean(el('wlNoteAuthor') ? el('wlNoteAuthor').value : '', 24);
            var charm = el('wlNoteCharm') ? el('wlNoteCharm').value : 'bow';
            var note = clean(el('wlNoteText') ? el('wlNoteText').value : '', 160);
            if (!author || !note) {
              if (noteStatus) noteStatus.textContent = 'Please add your name and a short style note.';
              return;
            }
            if (noteStatus) noteStatus.textContent = 'Pinning your style charm…';
            fetch(API, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'note', code: board.code, author: author, charm: charm, note: note })
            })
              .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
              .then(function (res) {
                if (el('wlViewNotes')) el('wlViewNotes').innerHTML = renderNotesHtml(res.notes || []);
                if (el('wlNoteText')) el('wlNoteText').value = '';
                if (noteStatus) noteStatus.textContent = 'Style charm pinned to ' + board.owner + '\'s board!';
              })
              .catch(function () {
                if (noteStatus) noteStatus.textContent = 'Could not save note right now. Please try again.';
              });
          });
        }
      })
      .catch(function () { initCreator(); });
  }

  function boot() {
    var params = new URLSearchParams(window.location.search);
    var code = (params.get('w') || '').toUpperCase().trim();
    if (/^[A-Z2-9]{6}$/.test(code)) {
      initViewer(code);
    } else {
      initCreator();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
