(function () {
  'use strict';

  var API = '/api/quiz';
  var BASE = 'https://breastcalculator.com';
  var PAGE_PATH = '/tools/breast-shape-personality-quiz/';
  var STORAGE_KEY = 'bc_my_quiz_challenge_v1';

  var ARCHETYPE_LABELS = {
    round: 'The Balanced Minimalist — Round',
    teardrop: 'The Sunlit Classic — Teardrop',
    'east-west': 'The Free-Spirited Muse — East-West',
    'side-set': 'The Open-Horizon Aesthetic — Side-Set',
    bell: 'The Grounded Sensualist — Bell',
    athletic: 'The Kinetic Sculptor — Athletic',
    asymmetric: 'The Creative Original — Asymmetric'
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function cleanName(raw) {
    return String(raw || '').replace(/[<>&"'`\r\n\t]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
  }

  function getQuizSnapshot() {
    if (window.__bcQuiz && typeof window.__bcQuiz.getSnapshot === 'function') {
      return window.__bcQuiz.getSnapshot();
    }
    return {
      archetype: 'round',
      answers: ['round', 'center', 'minimal', 'poised', 'smooth']
    };
  }

  function buildShareUrl(code, fallbackToken, refTag) {
    var origin = (window.location && window.location.origin && window.location.origin.indexOf('http') === 0)
      ? window.location.origin
      : BASE;
    var path = PAGE_PATH;
    var suffix = refTag ? '&ref=' + encodeURIComponent(refTag) : '';
    if (code) return origin + path + '?q=' + encodeURIComponent(code) + suffix;
    return origin + path + '?c=' + encodeURIComponent(fallbackToken) + suffix;
  }

  function encodeFallback(creator, archetype, answers) {
    try {
      var json = JSON.stringify({ n: creator, a: archetype, v: answers });
      return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {
      return '';
    }
  }

  function decodeFallback(token) {
    try {
      var pad = token.replace(/-/g, '+').replace(/_/g, '/');
      while (pad.length % 4) pad += '=';
      var data = JSON.parse(decodeURIComponent(escape(atob(pad))));
      if (!data || !data.n || !Array.isArray(data.v) || data.v.length !== 5) return null;
      return { creator: cleanName(data.n), archetype: String(data.a || 'round'), answers: data.v };
    } catch (e) {
      return null;
    }
  }

  function scoreVerdict(score, total) {
    var pct = Math.round((score / total) * 100);
    if (pct >= 80) return 'Certified Style Soulmate';
    if (pct >= 60) return 'Inner-Circle Bestie';
    if (pct >= 40) return 'Close Friend Energy';
    return 'Plot Twist — Time for Coffee & Catch-Up';
  }

  function renderLeaderboardHtml(scores, highlightPlayer) {
    if (!scores || !scores.length) {
      return '<p class="qc-empty">No friends have guessed yet. Drop your link in a group chat or Instagram Story to start the leaderboard!</p>';
    }
    var rows = scores.slice(0, 20).map(function (item, idx) {
      var pct = Math.round((item.score / (item.total || 5)) * 100);
      var medal = idx === 0 ? '1st' : (idx === 1 ? '2nd' : (idx === 2 ? '3rd' : '#' + (idx + 1)));
      var isMe = highlightPlayer && item.player === highlightPlayer;
      return '<li class="qc-lb-row' + (isMe ? ' is-me' : '') + '">' +
        '<span class="qc-lb-rank">' + medal + '</span>' +
        '<span class="qc-lb-name">' + escHtml(item.player) + (isMe ? ' <em>(You)</em>' : '') + '</span>' +
        '<span class="qc-lb-score">' + item.score + '/' + (item.total || 5) + ' · ' + pct + '%</span>' +
        '</li>';
    }).join('');
    return '<ol class="qc-lb-list">' + rows + '</ol>';
  }

  function drawStoryCard(creatorName, archetypeSlug, shareUrl) {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm Parisian champagne-ivory background
    var grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#fcf7f1');
    grad.addColorStop(0.5, '#f6ebe0');
    grad.addColorStop(1, '#ede0d4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Double editorial hairline frame
    ctx.strokeStyle = '#c9b2a1';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, 968, 1808);
    ctx.strokeStyle = '#dfd0c3';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(74, 74, 932, 1772);

    // Top edition kicker
    ctx.fillStyle = '#8f4a53';
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PARISIAN STYLE & FIT CHALLENGE', 540, 210);

    // Thin divider
    ctx.strokeStyle = '#8f4a53';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(420, 244);
    ctx.lineTo(660, 244);
    ctx.stroke();

    // Main serif headline
    ctx.fillStyle = '#2f211b';
    ctx.font = '700 76px Georgia, serif';
    ctx.fillText('How Well Do You', 540, 390);
    ctx.fillText('Know ' + creatorName + '?', 540, 488);

    // Subtitle
    ctx.fillStyle = '#685046';
    ctx.font = '400 34px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Guess my 5 everyday style & comfort picks', 540, 585);
    ctx.fillText('to unlock my archetype & join the leaderboard', 540, 638);

    // Central Link Sticker Zone (knowmequiz / decoyourtree IG Story pattern)
    var boxX = 160, boxY = 770, boxW = 760, boxH = 320;
    ctx.fillStyle = 'rgba(255, 252, 249, 0.92)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.strokeStyle = '#8f4a53';
    ctx.lineWidth = 4;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.restore();

    ctx.fillStyle = '#8f4a53';
    ctx.font = '700 32px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('DROP YOUR LINK STICKER HERE', 540, 912);
    ctx.fillStyle = '#7c6256';
    ctx.font = '400 26px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Tap to take ' + creatorName + '\'s 30-second quiz', 540, 972);

    // 3 Teaser Pills
    var pills = ['Zero Login Required', 'Live Bestie Leaderboard', '100% Measurement-Free'];
    var py = 1235;
    for (var i = 0; i < pills.length; i++) {
      ctx.fillStyle = '#fffaf5';
      ctx.fillRect(240, py, 600, 74);
      ctx.strokeStyle = '#dccbc0';
      ctx.lineWidth = 2;
      ctx.strokeRect(240, py, 600, 74);
      ctx.fillStyle = '#3f2e26';
      ctx.font = '600 28px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(pills[i], 540, py + 47);
      py += 102;
    }

    // Bottom brand signature
    ctx.fillStyle = '#8f4a53';
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText('BREASTCALCULATOR.COM', 540, 1715);
    ctx.fillStyle = '#7c6256';
    ctx.font = '400 24px -apple-system, BlinkMacSystemFont, sans-serif';
    var cleanDisplayUrl = shareUrl.replace(/^https?:\/\//, '');
    ctx.fillText(cleanDisplayUrl.length > 52 ? 'breastcalculator.com/tools/breast-shape-personality-quiz/' : cleanDisplayUrl, 540, 1765);

    // Trigger native mobile Web Share API (files) when supported, with desktop PNG download fallback
    var filename = creatorName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-style-challenge-story.png';
    var storyBtn = el('qcStoryCardBtn');
    var defaultLabel = storyBtn ? storyBtn.textContent : 'Share / Save 9:16 Story Card';
    if (window.BCAtelierReceipt && typeof window.BCAtelierReceipt.shareOrDownloadCanvas === 'function') {
      window.BCAtelierReceipt.shareOrDownloadCanvas(
        canvas,
        filename,
        'How Well Do You Know ' + creatorName + '?',
        'Guess ' + creatorName + '\'s 5 everyday style & comfort picks to join the leaderboard:',
        shareUrl,
        storyBtn,
        defaultLabel
      );
      return;
    }
    var a = document.createElement('a');
    a.download = filename;
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function showShareBox(data, shareUrl, isSavedOwner) {
    var box = el('qcShareBox');
    var urlInput = el('qcShareUrl');
    var waBtn = el('qcWaBtn');
    var lbWrap = el('qcOwnerLb');
    var lbTitle = el('qcOwnerLbTitle');
    if (!box || !urlInput) return;

    box.hidden = false;
    urlInput.value = shareUrl;
    if (waBtn) {
      var waUrl = shareUrl.indexOf('?') >= 0 ? shareUrl + '&ref=wa' : shareUrl + '?ref=wa';
      var waText = 'How well do you know my everyday style? Take my 30-second Parisian Archetype Challenge & see where you rank on my leaderboard: ' + waUrl;
      waBtn.href = 'https://wa.me/?text=' + encodeURIComponent(waText);
    }
    if (lbTitle) {
      lbTitle.textContent = data.creator + '\'s Live Bestie Leaderboard';
    }
    if (lbWrap) {
      lbWrap.innerHTML = renderLeaderboardHtml(data.scores || [], '');
    }
    if (!isSavedOwner) {
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function initCreatorFlow() {
    var form = el('qcCreateForm');
    var nameInput = el('qcCreatorName');
    var createBtn = el('qcCreateBtn');
    var statusEl = el('qcCreateStatus');
    var copyBtn = el('qcCopyLinkBtn');
    var storyBtn = el('qcStoryCardBtn');
    var refreshBtn = el('qcRefreshLbBtn');

    var activeData = null;
    var activeShareUrl = '';

    // Restore creator's saved challenge if they return to check their leaderboard
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.code && saved.creator) {
        activeData = saved;
        activeShareUrl = buildShareUrl(saved.code, '');
        if (nameInput && !nameInput.value) nameInput.value = saved.creator;
        showShareBox(saved, activeShareUrl, true);
        fetch(API + '?code=' + encodeURIComponent(saved.code))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (fresh) {
            if (fresh && fresh.code) {
              activeData = fresh;
              showShareBox(fresh, activeShareUrl, true);
            }
          }).catch(function () {});
      }
    } catch (e) {}

    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var creator = cleanName(nameInput ? nameInput.value : '');
        if (!creator) {
          if (statusEl) statusEl.textContent = 'Please enter your first name or nickname first.';
          if (nameInput) nameInput.focus();
          return;
        }
        var snap = getQuizSnapshot();
        if (createBtn) createBtn.disabled = true;
        if (statusEl) statusEl.textContent = 'Creating your personal challenge link…';

        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            creator: creator,
            archetype: snap.archetype,
            answers: snap.answers
          })
        })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
          .then(function (res) {
            activeData = res;
            activeShareUrl = buildShareUrl(res.code, '');
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: res.code, creator: res.creator, archetype: res.archetype }));
            } catch (e) {}
            if (statusEl) statusEl.textContent = 'Challenge ready! Share your link or Story card below.';
            showShareBox(res, activeShareUrl, false);
          })
          .catch(function () {
            // Stateless URL fallback if API unavailable (e.g., offline or local static server)
            var tok = encodeFallback(creator, snap.archetype, snap.answers);
            activeData = { code: '', creator: creator, archetype: snap.archetype, scores: [] };
            activeShareUrl = buildShareUrl('', tok);
            if (statusEl) statusEl.textContent = 'Challenge link ready! Share with your friends below.';
            showShareBox(activeData, activeShareUrl, false);
          })
          .finally(function () {
            if (createBtn) createBtn.disabled = false;
          });
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var inp = el('qcShareUrl');
        var val = (inp && inp.value) || activeShareUrl;
        if (!val) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(function () {
            copyBtn.textContent = 'Link Copied!';
            setTimeout(function () { copyBtn.textContent = 'Copy Challenge Link'; }, 1800);
          }).catch(function () {});
        } else if (inp) {
          inp.select();
          try { document.execCommand('copy'); } catch (e) {}
        }
      });
    }

    if (storyBtn) {
      storyBtn.addEventListener('click', function () {
        if (!activeData || !activeData.creator) return;
        drawStoryCard(activeData.creator, activeData.archetype, activeShareUrl);
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        if (!activeData || !activeData.code) return;
        refreshBtn.textContent = 'Refreshing…';
        fetch(API + '?code=' + encodeURIComponent(activeData.code))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (fresh) {
            if (fresh && fresh.code) {
              activeData = fresh;
              var lbWrap = el('qcOwnerLb');
              if (lbWrap) lbWrap.innerHTML = renderLeaderboardHtml(fresh.scores || [], '');
            }
          })
          .finally(function () {
            refreshBtn.textContent = 'Refresh Scores';
          });
      });
    }
  }

  function initFriendMode(code, fallbackToken) {
    var banner = el('qcFriendBanner');
    var bannerTitle = el('qcFriendTitle');
    var bannerSub = el('qcFriendSub');
    var playerRow = el('qcPlayerRow');
    var playerInput = el('qcPlayerName');
    var calcBtn = el('qcCalcBtn') || el('qzCalcBtn');
    var friendRes = el('qcFriendResult');
    var createCard = el('qcCreateCard');
    var selfRes = el('qzResult');

    if (!banner || !calcBtn) return;

    var challenge = null;

    function activateUI(ch) {
      challenge = ch;
      banner.hidden = false;
      if (playerRow) playerRow.hidden = false;
      if (bannerTitle) bannerTitle.textContent = ch.creator + ' Challenged You!';
      if (bannerSub) {
        bannerSub.textContent = 'Can you guess ' + ch.creator + '\'s 5 everyday style & comfort picks? Select what you think ' + ch.creator + ' chose below to join the leaderboard.';
      }
      calcBtn.textContent = 'Check My Score on ' + ch.creator + '\'s Quiz →';
      if (selfRes) selfRes.hidden = true;
      if (createCard) createCard.hidden = true;
    }

    if (code) {
      fetch(API + '?code=' + encodeURIComponent(code))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && data.creator) {
            activateUI(data);
          } else {
            initCreatorFlow();
          }
        })
        .catch(function () { initCreatorFlow(); });
    } else if (fallbackToken) {
      var decoded = decodeFallback(fallbackToken);
      if (decoded) activateUI(decoded);
      else initCreatorFlow();
    }

    // Intercept submit button in friend mode
    calcBtn.addEventListener('click', function (ev) {
      if (!challenge) return;
      ev.stopImmediatePropagation();
      var player = cleanName(playerInput ? playerInput.value : '');
      if (!player) {
        if (playerInput) {
          playerInput.focus();
          playerInput.setAttribute('placeholder', 'Enter your name to see your score…');
        }
        return;
      }
      var snap = getQuizSnapshot();
      calcBtn.disabled = true;
      calcBtn.textContent = 'Checking your answers…';

      function showFriendScore(res) {
        if (!friendRes) return;
        friendRes.hidden = false;
        var pct = Math.round((res.score / res.total) * 100);
        var verdict = scoreVerdict(res.score, res.total);
        var checks = (res.breakdown || []).map(function (ok, idx) {
          return '<span class="qc-chip ' + (ok ? 'ok' : 'no') + '">Q' + (idx + 1) + ' ' + (ok ? '✓' : '✗') + '</span>';
        }).join('');
        var archName = ARCHETYPE_LABELS[res.archetype] || res.archetype;

        friendRes.innerHTML =
          '<p class="qz-kicker">CHALLENGE RESULT FOR ' + escHtml(res.player).toUpperCase() + '</p>' +
          '<h2 class="qc-big-score">' + res.score + ' / ' + res.total + ' · ' + pct + '% — ' + escHtml(verdict) + '</h2>' +
          '<p class="qz-desc">' + escHtml(res.creator) + '\'s Parisian Style Archetype is <strong>' + escHtml(archName) + '</strong>.</p>' +
          '<div class="qc-chips">' + checks + '</div>' +
          '<div class="qc-lb-box"><h3>' + escHtml(res.creator) + '\'s Bestie Leaderboard</h3>' +
          renderLeaderboardHtml(res.scores || [{ player: res.player, score: res.score, total: res.total }], res.player) +
          '</div>' +
          '<div class="qc-viral-cta">' +
            '<p><strong>Now it\'s your turn!</strong> See which of your friends knows your style best.</p>' +
            '<a href="' + PAGE_PATH + '" class="qz-submit" style="display:inline-block;text-align:center;text-decoration:none">Create Your Own Challenge &amp; Send to Group Chat &rarr;</a>' +
          '</div>';
        friendRes.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (challenge.code) {
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'submit',
            code: challenge.code,
            player: player,
            guesses: snap.answers
          })
        })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
          .then(showFriendScore)
          .catch(function () {
            calcBtn.disabled = false;
            calcBtn.textContent = 'Try Again →';
          });
      } else if (challenge.answers) {
        var bd = challenge.answers.map(function (a, i) { return a === snap.answers[i]; });
        var sc = bd.filter(Boolean).length;
        showFriendScore({
          creator: challenge.creator,
          archetype: challenge.archetype,
          player: player,
          score: sc,
          total: 5,
          breakdown: bd,
          scores: [{ player: player, score: sc, total: 5 }]
        });
      }
    }, true);
  }

  function boot() {
    var params = new URLSearchParams(window.location.search);
    var code = (params.get('q') || '').toUpperCase().trim();
    var tok = (params.get('c') || '').trim();
    if (/^[A-Z2-9]{6}$/.test(code) || tok) {
      initFriendMode(/^[A-Z2-9]{6}$/.test(code) ? code : '', tok);
    } else {
      initCreatorFlow();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
