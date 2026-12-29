/* Anonymous Fit Check Poll — zero-privacy-leak 2-size voting via /api/poll */
(function () {
  'use strict';

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function currentSizes() {
    var aBand = document.querySelector('[data-viz-band="a"]');
    var aCup = document.querySelector('[data-viz-cup="a"]');
    var bBand = document.querySelector('[data-viz-band="b"]');
    var bCup = document.querySelector('[data-viz-cup="b"]');
    var sizeA = (aBand && aCup) ? (aBand.value + aCup.value) : '34C';
    var sizeB = (bBand && bCup) ? (bBand.value + bCup.value) : '36B';
    return { sizeA: sizeA, sizeB: sizeB };
  }

  function syncVisualizerTo(sizeA, sizeB) {
    if (!sizeA || !sizeB) return;
    var mA = /^(\d+)([A-Z]+)$/i.exec(sizeA);
    var mB = /^(\d+)([A-Z]+)$/i.exec(sizeB);
    var aBand = document.querySelector('[data-viz-band="a"]');
    var aCup = document.querySelector('[data-viz-cup="a"]');
    var bBand = document.querySelector('[data-viz-band="b"]');
    var bCup = document.querySelector('[data-viz-cup="b"]');
    if (mA && aBand && aCup) {
      aBand.value = mA[1];
      aCup.value = mA[2].toUpperCase();
      aBand.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (mB && bBand && bCup) {
      bBand.value = mB[1];
      bCup.value = mB[2].toUpperCase();
      bBand.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function renderVoteCard(host, poll) {
    var total = (poll.votesA || 0) + (poll.votesB || 0);
    var pctA = total ? Math.round((poll.votesA / total) * 100) : 50;
    var pctB = total ? (100 - pctA) : 50;
    var storageKey = 'bc_fit_poll_voted_' + poll.code;
    var voted = '';
    try { voted = localStorage.getItem(storageKey) || ''; } catch (e) {}
    var pollUrl = location.origin + '/tools/bra-size-visualizer/?poll=' + encodeURIComponent(poll.code) + '#a=' + encodeURIComponent(poll.sizeA) + '&b=' + encodeURIComponent(poll.sizeB);

    host.innerHTML =
      '<section aria-label="Anonymous Fit Check Poll" style="margin:0 0 1.25rem;padding:1.25rem 1.35rem;border-radius:16px;border:1.5px solid #8f4a53;background:linear-gradient(155deg,#fffaf6 0%,#f9efe6 100%)">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.45rem">' +
          '<span style="font-size:.74rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8f4a53">Anonymous Fit Check Poll &middot; #' + esc(poll.code) + '</span>' +
          '<span style="font-size:.76rem;color:#6c5549">' + total + ' vote' + (total === 1 ? '' : 's') + ' &middot; Zero personal info stored</span>' +
        '</div>' +
        '<h2 style="margin:0 0 .45rem;font-size:1.25rem;color:#2e1f19">Help decide: ' + esc(poll.sizeA) + ' vs ' + esc(poll.sizeB) + '</h2>' +
        '<p style="margin:0 0 .9rem;font-size:.9rem;color:#4f3c35;line-height:1.55">' +
          '<strong>Shape profile:</strong> ' + esc(poll.shape) +
          (poll.note ? ' &mdash; &ldquo;' + esc(poll.note) + '&rdquo;' : ' &mdash; Compare the 1:1 silhouettes below and vote for the better starting fit.') +
        '</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.75rem;margin-bottom:.85rem">' +
          '<button type="button" data-poll-vote="a" ' + (voted ? 'disabled ' : '') + 'style="min-height:48px;padding:.7rem 1rem;border-radius:12px;border:1.5px solid ' + (voted === 'a' ? '#8f4a53' : '#d6c1b2') + ';background:' + (voted === 'a' ? '#8f4a53' : '#fff') + ';color:' + (voted === 'a' ? '#fff' : '#2e1f19') + ';font-weight:700;font-size:.95rem;cursor:' + (voted ? 'default' : 'pointer') + '">' +
            'Vote ' + esc(poll.sizeA) + (voted || total > 0 ? ' (' + pctA + '%)' : '') +
          '</button>' +
          '<button type="button" data-poll-vote="b" ' + (voted ? 'disabled ' : '') + 'style="min-height:48px;padding:.7rem 1rem;border-radius:12px;border:1.5px solid ' + (voted === 'b' ? '#8f4a53' : '#d6c1b2') + ';background:' + (voted === 'b' ? '#8f4a53' : '#fff') + ';color:' + (voted === 'b' ? '#fff' : '#2e1f19') + ';font-weight:700;font-size:.95rem;cursor:' + (voted ? 'default' : 'pointer') + '">' +
            'Vote ' + esc(poll.sizeB) + (voted || total > 0 ? ' (' + pctB + '%)' : '') +
          '</button>' +
        '</div>' +
        (total > 0
          ? '<div style="height:10px;border-radius:999px;background:#ead8ca;overflow:hidden;display:flex;margin-bottom:.75rem" aria-hidden="true">' +
              '<div style="width:' + pctA + '%;background:#8f4a53;transition:width .3s"></div>' +
              '<div style="width:' + pctB + '%;background:#c49a73;transition:width .3s"></div>' +
            '</div>'
          : '') +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:.65rem;font-size:.84rem">' +
          '<button type="button" data-poll-share style="min-height:38px;padding:.35rem .85rem;border-radius:999px;border:1px solid #cbb6a6;background:#fff;color:#32241e;font-weight:600;cursor:pointer">Share Poll Link</button>' +
          '<a href="/" style="color:#8f4a53;font-weight:700;text-decoration:underline">Check Your Own True Size &rarr;</a>' +
          '<span data-poll-status role="status" style="color:#743942"></span>' +
        '</div>' +
      '</section>';

    host.querySelectorAll('[data-poll-vote]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var choice = btn.getAttribute('data-poll-vote');
        btn.disabled = true;
        fetch('/api/poll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'vote', code: poll.code, choice: choice })
        })
          .then(function (r) { return r.json(); })
          .then(function (updated) {
            if (!updated || updated.error) return;
            try { localStorage.setItem(storageKey, choice); } catch (e) {}
            renderVoteCard(host, updated);
          })
          .catch(function () { btn.disabled = false; });
      });
    });

    var shareBtn = host.querySelector('[data-poll-share]');
    var statusEl = host.querySelector('[data-poll-status]');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({
            title: 'Fit Check Poll: ' + poll.sizeA + ' vs ' + poll.sizeB,
            text: 'Help vote anonymously between ' + poll.sizeA + ' and ' + poll.sizeB + ' (' + poll.shape + ' shape):',
            url: pollUrl
          }).catch(function () {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(pollUrl).then(function () {
            if (statusEl) statusEl.textContent = 'Poll link copied!';
          });
        }
      });
    }
  }

  function renderCreator(host, initialA, initialB) {
    var sizes = currentSizes();
    var sizeA = initialA || sizes.sizeA;
    var sizeB = initialB || sizes.sizeB;
    host.innerHTML =
      '<section id="fit-poll-creator" aria-label="Create Anonymous Fit Check Poll" style="margin:0 0 1.25rem;padding:1.25rem 1.35rem;border-radius:16px;border:1.5px solid #d9bfae;background:linear-gradient(155deg,#fffaf6 0%,#f8eee5 100%)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.45rem">' +
          '<span style="font-size:.74rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8f4a53">Zero-Privacy-Leak Fit Check Poll</span>' +
          '<button type="button" data-poll-close aria-label="Close poll creator" style="background:none;border:1px solid #d6c1b2;border-radius:8px;padding:2px 9px;cursor:pointer;color:#4f3c35">&times;</button>' +
        '</div>' +
        '<h2 style="margin:0 0 .4rem;font-size:1.2rem;color:#2e1f19">Torn between two sizes? Let besties or r/ABraThatFits vote</h2>' +
        '<p style="margin:0 0 .9rem;font-size:.86rem;color:#5a453b;line-height:1.55">Creates an anonymous voting link showing only the 2 candidate sizes, shape note, and the 1:1 silhouette comparison &mdash; zero names, photos, or emails.</p>' +
        '<form id="fitPollForm" style="display:grid;gap:.75rem">' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.65rem">' +
            '<label style="font-size:.82rem;font-weight:600;color:#32241e;display:flex;flex-direction:column;gap:4px">Option A<input name="sizeA" type="text" required value="' + esc(sizeA) + '" maxlength="6" style="min-height:42px;padding:0 .7rem;border:1px solid #cbb6a6;border-radius:10px;font-size:16px;background:#fff"/></label>' +
            '<label style="font-size:.82rem;font-weight:600;color:#32241e;display:flex;flex-direction:column;gap:4px">Option B<input name="sizeB" type="text" required value="' + esc(sizeB) + '" maxlength="6" style="min-height:42px;padding:0 .7rem;border:1px solid #cbb6a6;border-radius:10px;font-size:16px;background:#fff"/></label>' +
            '<label style="font-size:.82rem;font-weight:600;color:#32241e;display:flex;flex-direction:column;gap:4px">Shape Profile<select name="shape" style="min-height:42px;padding:0 .6rem;border:1px solid #cbb6a6;border-radius:10px;font-size:16px;background:#fff">' +
              '<option value="Balanced">Balanced</option><option value="Projected">Projected</option><option value="Shallow">Shallow</option><option value="East-West">East-West</option><option value="Full on Bottom">Full on Bottom</option><option value="Full on Top">Full on Top</option>' +
            '</select></label>' +
          '</div>' +
          '<label style="font-size:.82rem;font-weight:600;color:#32241e;display:flex;flex-direction:column;gap:4px">Optional 1-line fit question (no personal details)<input name="note" type="text" maxlength="140" placeholder="e.g. Band rides up on 34DD, worried 32DDD wires might feel narrow" style="min-height:42px;padding:0 .75rem;border:1px solid #cbb6a6;border-radius:10px;font-size:16px;background:#fff"/></label>' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:.65rem">' +
            '<button type="submit" style="min-height:44px;padding:.6rem 1.2rem;border-radius:10px;border:none;background:#8f4a53;color:#fff;font-weight:700;font-size:.92rem;cursor:pointer">Generate Anonymous Poll Link</button>' +
            '<span data-poll-err role="status" style="font-size:.84rem;color:#9b2c2c"></span>' +
          '</div>' +
        '</form>' +
        '<div id="fitPollCreated" hidden style="margin-top:1rem;padding:1rem;border-radius:12px;background:#fff;border:1px solid #e2cfc1"></div>' +
      '</section>';

    host.querySelector('[data-poll-close]').addEventListener('click', function () {
      host.innerHTML = '';
    });

    var form = document.getElementById('fitPollForm');
    var errEl = host.querySelector('[data-poll-err]');
    var createdEl = document.getElementById('fitPollCreated');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.textContent = '';
      var fd = new FormData(form);
      var payload = {
        action: 'create',
        sizeA: String(fd.get('sizeA') || '').trim().toUpperCase(),
        sizeB: String(fd.get('sizeB') || '').trim().toUpperCase(),
        shape: String(fd.get('shape') || 'Balanced'),
        note: String(fd.get('note') || '').trim()
      };
      fetch('/api/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || data.error) {
            errEl.textContent = (data && data.error) || 'Enter two different valid sizes (e.g. 32DDD and 34DD).';
            return;
          }
          var pollUrl = location.origin + '/tools/bra-size-visualizer/?poll=' + encodeURIComponent(data.code) + '#a=' + encodeURIComponent(data.sizeA) + '&b=' + encodeURIComponent(data.sizeB);
          var redditCopy = 'Deciding between ' + data.sizeA + ' and ' + data.sizeB + ' (' + data.shape + ' shape' + (data.note ? ' — ' + data.note : '') + '). Made an anonymous 1:1 visual poll so you can see the cup geometry side by side & vote: ' + pollUrl;
          syncVisualizerTo(data.sizeA, data.sizeB);
          createdEl.hidden = false;
          createdEl.innerHTML =
            '<p style="margin:0 0 6px;font-weight:700;color:#1d5e37">Poll Ready! Share this anonymous link:</p>' +
            '<input type="url" readonly value="' + esc(pollUrl) + '" aria-label="Anonymous fit check poll link" style="width:100%;min-height:40px;padding:0 .7rem;border:1px solid #d6c1b2;border-radius:8px;font-size:.86rem;margin-bottom:.65rem;background:#faf6f2"/>' +
            '<div style="display:flex;flex-wrap:wrap;gap:.55rem">' +
              '<button type="button" data-copy-poll style="min-height:40px;padding:.45rem .9rem;border-radius:999px;border:none;background:#8f4a53;color:#fff;font-weight:600;font-size:.85rem;cursor:pointer">Copy Poll Link</button>' +
              '<button type="button" data-copy-reddit style="min-height:40px;padding:.45rem .9rem;border-radius:999px;border:1px solid #cbb6a6;background:#fff;color:#32241e;font-weight:600;font-size:.85rem;cursor:pointer">Copy Group / Reddit Post</button>' +
              '<a href="' + esc(pollUrl) + '" style="display:inline-flex;align-items:center;min-height:40px;padding:0 .5rem;color:#8f4a53;font-weight:700;font-size:.85rem;text-decoration:underline">Open Live Poll &rarr;</a>' +
            '</div>' +
            '<p data-copy-feedback role="status" style="margin:.45rem 0 0;font-size:.82rem;color:#743942"></p>';
          var fb = createdEl.querySelector('[data-copy-feedback]');
          createdEl.querySelector('[data-copy-poll]').addEventListener('click', function () {
            if (navigator.share) {
              navigator.share({ title: 'Fit Check Poll: ' + data.sizeA + ' vs ' + data.sizeB, url: pollUrl }).catch(function () {});
            } else if (navigator.clipboard) {
              navigator.clipboard.writeText(pollUrl).then(function () { fb.textContent = 'Poll link copied!'; });
            }
          });
          createdEl.querySelector('[data-copy-reddit]').addEventListener('click', function () {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(redditCopy).then(function () { fb.textContent = 'Ready-to-paste Reddit / group chat message copied!'; });
            }
          });
        })
        .catch(function () {
          errEl.textContent = 'Could not reach poll server right now. Please try again.';
        });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var host = document.getElementById('fit-poll-host');
    if (!host) return;
    var params = new URLSearchParams(location.search);
    var code = (params.get('poll') || '').trim().toUpperCase();
    var openBtn = document.getElementById('vizPollOpenBtn');

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        var cur = currentSizes();
        renderCreator(host, cur.sizeA, cur.sizeB);
        host.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (code) {
      fetch('/api/poll?code=' + encodeURIComponent(code))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (poll) {
          if (!poll || poll.error) return;
          syncVisualizerTo(poll.sizeA, poll.sizeB);
          renderVoteCard(host, poll);
        })
        .catch(function () {});
    } else if (params.get('create_poll') === '1') {
      renderCreator(host, params.get('a') || '', params.get('b') || '');
    }
  });
})();
