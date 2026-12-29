(function () {
  'use strict';

  var API = '/api/iq';
  var BASE = 'https://breastcalculator.com';
  var PAGE_PATH = '/tools/bra-size-iq-challenge/';
  var STORAGE_KEY = 'bc_bra_iq_room_v1';

  var QUESTIONS = [
    {
      q: '1. Between US 34C and US 36B, which cup actually holds MORE breast volume?',
      visual:
        '<svg viewBox="0 0 360 110" role="img" aria-label="Two equal volume cups on different band widths" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto 12px">' +
          '<rect x="14" y="12" width="150" height="86" rx="12" fill="#fff" stroke="#e4d2c4"/>' +
          '<path d="M52 62c0-22 74-22 74 0Z" fill="#f2d9d0" stroke="#8f4a53" stroke-width="2"/>' +
          '<text x="89" y="84" text-anchor="middle" font-size="14" font-weight="700" fill="#32241e">34C</text>' +
          '<text x="180" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#8f4a53">VS</text>' +
          '<rect x="196" y="12" width="150" height="86" rx="12" fill="#fff" stroke="#e4d2c4"/>' +
          '<path d="M234 62c0-22 74-22 74 0Z" fill="#f2d9d0" stroke="#8f4a53" stroke-width="2"/>' +
          '<text x="271" y="84" text-anchor="middle" font-size="14" font-weight="700" fill="#32241e">36B</text>' +
        '</svg>',
      options: [
        '34C holds noticeably more volume',
        '36B holds more because the band is bigger',
        'They hold virtually the SAME cup volume (sister sizes)',
        'Neither — cup letters never depend on band size'
      ],
      correct: 2,
      explain: '34C and 36B are sister sizes (~390 cc each). Cup letter is relative to band circumference—not a fixed volume!'
    },
    {
      q: '2. In ergonomic bra design, what carries 80%–85% of total bust support?',
      visual:
        '<svg viewBox="0 0 360 100" role="img" aria-label="Bra band load distribution diagram" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto 12px">' +
          '<rect x="20" y="20" width="320" height="22" rx="11" fill="#efe2d7"/>' +
          '<rect x="20" y="20" width="262" height="22" rx="11" fill="#8f4a53"/>' +
          '<text x="150" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">80% – 85% Primary Support</text>' +
          '<text x="311" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="#5a453b">15%</text>' +
          '<text x="180" y="72" text-anchor="middle" font-size="13" fill="#5a453b">Which part of the bra does the heavy lifting?</text>' +
        '</svg>',
      options: [
        'Thick padded shoulder straps',
        'The snug, level horizontal band around the ribcage',
        'Molded foam cup padding',
        'The front clasp or center gore alone'
      ],
      correct: 1,
      explain: 'A properly fitted snug band anchors around the ribcage and carries 80%–85% of the weight. Straps only stabilize the upper cup (15%–20%).'
    },
    {
      q: '3. True or False: Wearing a "D cup" (like 30D) automatically means a very large bust.',
      visual: '',
      options: [
        'True — any D cup is universally large',
        'False — a 30D holds roughly the same cup volume as a 36A (~310 cc)',
        'True — D always equals 1,000 cc',
        'False — D cups are always smaller than B cups'
      ],
      correct: 1,
      explain: 'Myth busted! A "D" simply means a 4-inch difference between bust and underbust. On a petite 30 band, 30D has nearly the same cup volume as 36A.'
    },
    {
      q: '4. If a bra band rides up your back by midday, what is almost always the real cause?',
      visual: '',
      options: [
        'The band is too TIGHT',
        'The band is too LOOSE (letting bust weight pull the back up)',
        'The underwires are too soft',
        'The fabric shrank in the wash'
      ],
      correct: 1,
      explain: 'Counterintuitive but true: a loose band cannot anchor on the ribcage, so the weight in front acts like a seesaw and pulls the back band upward.'
    },
    {
      q: '5. Which everyday object is closest to the weight of ONE average US 34D breast (~470 g)?',
      visual: '',
      options: [
        'One golf ball (~46 g)',
        'One standard 500 mL water bottle (~1.04 lb)',
        'One 16-inch laptop (~4.7 lb)',
        'One bowling ball (~12 lb)'
      ],
      correct: 1,
      explain: 'At ~500 cc × 0.94 g/cc, one 34D breast weighs roughly 470 g (~1.04 lb)—almost identical to a single 500 mL water bottle (about 2.1 lb for the pair!).'
    },
    {
      q: '6. Shopping across brands: what is a US 34DDD equivalent to in standard UK sizing?',
      visual: '',
      options: [
        'UK 34DD',
        'UK 34E',
        'UK 34F',
        'UK 36E'
      ],
      correct: 1,
      explain: 'Up to DD, US and UK match. After DD, US uses DDD while UK uses E—so US 34DDD = UK 34E (same band, 6th cup step).'
    }
  ];

  function el(id) { return document.getElementById(id); }
  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function cleanName(raw) {
    return String(raw || '').replace(/[<>&"'`\r\n\t]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
  }

  function iqTier(score) {
    if (score === 6) return { title: 'Atelier Fit Savant (Top 5%)', line: 'You crushed every bra sizing myth that trips up 90% of people!' };
    if (score >= 4) return { title: 'Certified Fit Insider', line: 'Impressive—you easily beat the average partner or shopper!' };
    if (score >= 2) return { title: 'Caught by the D-Cup Myth', line: 'You got a few right, just like most shoppers before learning sister sizing.' };
    return { title: 'Total Sizing Plot Twist', line: '90% of people miss these too—now you know why 80% wear the wrong size!' };
  }

  function renderLeaderboard(scores, me) {
    if (!scores || !scores.length) return '<p style="font-size:.84rem;color:#6f584d;margin:0">No scores in this group yet—share your challenge link!</p>';
    return '<ol class="iq-lb-list">' + scores.slice(0, 20).map(function (row, idx) {
      var rank = idx === 0 ? '1st' : (idx === 1 ? '2nd' : (idx === 2 ? '3rd' : '#' + (idx + 1)));
      var isMe = me && row.player === me;
      return '<li class="iq-lb-row' + (isMe ? ' is-me' : '') + '">' +
        '<span class="iq-lb-rank">' + rank + '</span>' +
        '<span class="iq-lb-name">' + esc(row.player) + (isMe ? ' <em>(You)</em>' : '') + '</span>' +
        '<span class="iq-lb-score">' + row.score + '/6</span></li>';
    }).join('') + '</ol>';
  }

  function shareScoreCard(score, tierObj, btn) {
    if (!window.BCAtelierReceipt) return;
    var pct = Math.round((score / 6) * 100);
    window.BCAtelierReceipt.shareReceipt({
      heading: 'BRA SIZE IQ CHALLENGE',
      badgeLabel: '90% OF PEOPLE FAIL THIS QUIZ',
      headline: 'I Scored ' + score + ' / 6 (' + pct + '%)',
      items: [
        { label: 'IQ Rank', value: tierObj.title },
        { label: 'Questions Cleared', value: score + ' of 6 Fit Myths' },
        { label: 'Personal Info Shared', value: 'Zero (100% Trivia)' }
      ],
      note: 'Can your partner or besties beat ' + score + '/6? Search "Bra IQ" on breastcalculator.com to take the 30-second test!',
      filename: 'bra-size-iq-score-' + score + 'of6.png',
      shareTitle: 'I scored ' + score + '/6 on the Bra Size IQ Challenge!',
      shareText: '90% of people fail this 6-question Bra Size IQ test—I got ' + score + '/6! Can you beat me?'
    }, btn);
  }

  function boot() {
    var params = new URLSearchParams(window.location.search);
    var roomCode = (params.get('g') || '').toUpperCase().trim();
    if (!/^[A-Z2-9]{6}$/.test(roomCode)) roomCode = '';

    var cur = 0;
    var score = 0;
    var answered = false;

    var qBox = el('iqQuizBox');
    var qCount = el('iqStepCount');
    var qFill = el('iqStepFill');
    var qTitle = el('iqQTitle');
    var qVisual = el('iqQVisual');
    var qOpts = el('iqOpts');
    var qExplain = el('iqExplain');
    var qNextBtn = el('iqNextBtn');
    var resBox = el('iqResultBox');
    var roomBanner = el('iqRoomBanner');

    if (roomCode && roomBanner) {
      fetch(API + '?code=' + encodeURIComponent(roomCode))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && data.creator) {
            roomBanner.hidden = false;
            roomBanner.innerHTML = '<strong>' + esc(data.creator) + ' challenged you to beat their Bra Size IQ score!</strong> Finish all 6 questions below to join ' + esc(data.creator) + '\'s live leaderboard.';
          } else {
            roomCode = '';
          }
        }).catch(function () {});
    }

    function renderQuestion() {
      answered = false;
      var item = QUESTIONS[cur];
      if (qCount) qCount.textContent = 'Question ' + (cur + 1) + ' of ' + QUESTIONS.length;
      if (qFill) qFill.style.width = Math.round(((cur + 1) / QUESTIONS.length) * 100) + '%';
      if (qTitle) qTitle.textContent = item.q;
      if (qVisual) qVisual.innerHTML = item.visual || '';
      if (qExplain) { qExplain.hidden = true; qExplain.textContent = ''; }
      if (qNextBtn) qNextBtn.hidden = true;

      if (qOpts) {
        qOpts.innerHTML = item.options.map(function (txt, idx) {
          return '<button type="button" class="iq-opt" data-idx="' + idx + '">' + esc(txt) + '</button>';
        }).join('');
        qOpts.querySelectorAll('.iq-opt').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (answered) return;
            answered = true;
            var picked = Number(btn.getAttribute('data-idx'));
            var isRight = picked === item.correct;
            if (isRight) score++;
            qOpts.querySelectorAll('.iq-opt').forEach(function (b, i) {
              b.disabled = true;
              if (i === item.correct) b.classList.add('is-correct');
              else if (i === picked && !isRight) b.classList.add('is-wrong');
            });
            if (qExplain) {
              qExplain.hidden = false;
              qExplain.innerHTML = '<strong>' + (isRight ? 'Correct! ' : 'Not quite! ') + '</strong>' + esc(item.explain);
            }
            if (qNextBtn) {
              qNextBtn.hidden = false;
              qNextBtn.textContent = cur === QUESTIONS.length - 1 ? 'See My Bra Size IQ Score →' : 'Next Question →';
            }
          });
        });
      }
    }

    function showResults() {
      if (qBox) qBox.hidden = true;
      if (!resBox) return;
      resBox.hidden = false;
      var tier = iqTier(score);
      var pct = Math.round((score / QUESTIONS.length) * 100);
      var defaultShare = BASE + PAGE_PATH + '?ref=iq';

      resBox.innerHTML =
        '<p class="iq-kicker">YOUR BRA SIZE IQ RESULT</p>' +
        '<h2 class="iq-big-score">' + score + ' / 6 · ' + pct + '% — ' + esc(tier.title) + '</h2>' +
        '<p class="iq-res-line">' + esc(tier.line) + '</p>' +
        '<div class="iq-actions">' +
          '<button type="button" id="iqStoryBtn" class="iq-btn iq-btn-rose">Share 9:16 Score Card</button>' +
          '<a id="iqWaBtn" class="iq-btn iq-btn-dark" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent('90% of people fail this 6-question Bra Size IQ test—I scored ' + score + '/6! Bet you cannot beat me: ' + defaultShare) + '">Challenge on WhatsApp</a>' +
          '<button type="button" id="iqRetakeBtn" class="iq-btn iq-btn-light">Play Again</button>' +
        '</div>' +
        '<div class="iq-lb-card">' +
          '<h3>' + (roomCode ? 'Join the Group Leaderboard' : 'Challenge Your Partner or Group Chat (Live Leaderboard)') + '</h3>' +
          '<p style="font-size:.85rem;color:#5a463d;margin:0 0 10px">' + (roomCode ? 'Enter your name to post your ' + score + '/6 score to this challenge leaderboard:' : 'Enter your nickname to generate a personal challenge link and see who scores highest:') + '</p>' +
          '<form id="iqRoomForm" style="display:flex;flex-wrap:wrap;gap:8px">' +
            '<input type="text" id="iqNameInput" maxlength="24" autocomplete="given-name" aria-label="Your name or nickname" placeholder="Your first name (e.g. Alex)" style="flex:1 1 200px;padding:10px 12px;border:1px solid #cbb6a6;border-radius:10px;font-size:16px"/>' +
            '<button type="submit" id="iqRoomBtn" class="iq-btn iq-btn-rose" style="flex:0 0 auto">' + (roomCode ? 'Post My Score →' : 'Create Challenge Link →') + '</button>' +
          '</form>' +
          '<p id="iqRoomStatus" role="status" aria-live="polite" style="font-size:.83rem;color:#743942;font-weight:600;margin:8px 0 0"></p>' +
          '<div id="iqRoomShare" hidden style="margin-top:10px">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<input type="text" id="iqRoomUrl" readonly aria-label="Challenge leaderboard link" style="flex:1 1 240px;padding:9px 11px;border:1px solid #cbb6a6;border-radius:10px;font-family:ui-monospace,monospace;font-size:.82rem"/>' +
              '<button type="button" id="iqCopyUrlBtn" class="iq-btn iq-btn-dark">Copy Link</button>' +
            '</div>' +
          '</div>' +
          '<div id="iqLbListWrap" style="margin-top:12px"></div>' +
        '</div>' +
        '<div class="iq-funnel">' +
          '<p style="margin:0 0 10px;font-size:.92rem;color:#32241e"><strong>Curious about your own true size?</strong> Over 80% of shoppers discover a better-fitting band &amp; cup in 60 seconds.</p>' +
          '<div class="iq-actions" style="justify-content:center">' +
            '<a href="/" class="iq-btn iq-btn-rose">Check Your True Size (Free) &rarr;</a>' +
            '<a href="/tools/bra-size-visualizer/" class="iq-btn iq-btn-light">Open 1:1 Visual Size Comparator &rarr;</a>' +
          '</div>' +
        '</div>';

      el('iqStoryBtn').addEventListener('click', function () { shareScoreCard(score, tier, el('iqStoryBtn')); });
      el('iqRetakeBtn').addEventListener('click', function () {
        cur = 0; score = 0; resBox.hidden = true; if (qBox) qBox.hidden = false; renderQuestion();
      });

      el('iqRoomForm').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var nm = cleanName(el('iqNameInput').value);
        if (!nm) { el('iqRoomStatus').textContent = 'Please enter your name first.'; return; }
        el('iqRoomBtn').disabled = true;
        el('iqRoomStatus').textContent = roomCode ? 'Posting your score…' : 'Creating your challenge leaderboard…';
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(roomCode ? { action: 'submit', code: roomCode, player: nm, score: score } : { action: 'create', creator: nm, score: score })
        })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
          .then(function (data) {
            var url = (window.location.origin || BASE) + PAGE_PATH + '?g=' + encodeURIComponent(data.code);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: data.code, creator: data.creator })); } catch (e) {}
            el('iqRoomStatus').textContent = roomCode ? ('Score posted! Share this leaderboard link with more friends:') : ('Challenge link ready! Send it to your partner or group chat:');
            el('iqRoomShare').hidden = false;
            el('iqRoomUrl').value = url;
            el('iqLbListWrap').innerHTML = renderLeaderboard(data.scores, nm);
            var wa = el('iqWaBtn');
            if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent('90% of people fail this 6-question Bra Size IQ test—I got ' + score + '/6! Try to beat me on my leaderboard: ' + url + '&ref=wa');
            el('iqCopyUrlBtn').onclick = function () {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(function () {
                  el('iqCopyUrlBtn').textContent = 'Copied!';
                  setTimeout(function () { el('iqCopyUrlBtn').textContent = 'Copy Link'; }, 1800);
                }).catch(function () {});
              }
            };
          })
          .catch(function () {
            el('iqRoomStatus').textContent = 'Could not reach leaderboard right now—you can still share your 9:16 score card above!';
            el('iqRoomBtn').disabled = false;
          });
      });

      resBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    if (qNextBtn) {
      qNextBtn.addEventListener('click', function () {
        if (cur < QUESTIONS.length - 1) { cur++; renderQuestion(); }
        else { showResults(); }
      });
    }

    if (window.BCAtelierReceipt) {
      window.BCAtelierReceipt.mountMobileThumbBar({
        shareLabel: 'Share 9:16 IQ Card',
        nextHref: '/',
        nextLabel: 'Check True Size →',
        onShare: function (btn) { shareScoreCard(score, iqTier(score), btn); }
      });
    }

    renderQuestion();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
