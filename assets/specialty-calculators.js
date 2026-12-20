/* Interactive logic for Sports Bra Size & Plus-Size / Full-Bust calculators. */
(function (api) {
  'use strict';
  if (!api) return;

  function toInches(val, unit) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return NaN;
    return unit === 'cm' ? n / 2.54 : n;
  }

  function alphaRange(band, cupIdx) {
    if (band <= 30 && cupIdx <= 3) return 'XS (check band snugness)';
    if (band <= 32 && cupIdx <= 4) return 'S (or S-DD for fuller cups)';
    if (band <= 34 && cupIdx <= 4) return 'M (or M-DD for fuller cups)';
    if (band <= 36 && cupIdx <= 5) return 'L (bra-sized strongly preferred above C)';
    if (band <= 38 && cupIdx <= 5) return 'XL (bra-sized strongly preferred)';
    if (band <= 42) return '1X–2X (use bra-sized encapsulation for support)';
    return '2X–4X (choose bra-sized encapsulation with hook-and-eye back)';
  }

  function wireSports(root) {
    const form = root.querySelector('form');
    const outSize = root.querySelector('[data-sports-size]');
    const outIntl = root.querySelector('[data-sports-intl]');
    const outAlpha = root.querySelector('[data-sports-alpha]');
    const outStyle = root.querySelector('[data-sports-style]');
    const outNote = root.querySelector('[data-sports-note]');
    if (!form) return;

    function calc() {
      const unit = form.querySelector('[name="unit"]').value;
      const ub = toInches(form.querySelector('[name="underbust"]').value, unit);
      const bust = toInches(form.querySelector('[name="bust"]').value, unit);
      const impact = form.querySelector('[name="impact"]').value;
      if (!Number.isFinite(ub) || !Number.isFinite(bust) || bust < ub) {
        outSize.textContent = 'Check inputs';
        outIntl.textContent = '—';
        outAlpha.textContent = '—';
        outStyle.textContent = 'Enter a bust measurement equal to or greater than your underbust.';
        outNote.textContent = '';
        return;
      }
      const res = api.calculateBraSize(ub, bust);
      const cupIdx = Math.max(0, api.CUP_SIZES.indexOf(res.cupLetter));
      outSize.textContent = res.us;
      outIntl.textContent = 'UK ' + res.uk + ' · EU ' + res.eu + ' · FR ' + res.fr + ' · AU ' + res.au;
      outAlpha.textContent = alphaRange(res.bandSize, cupIdx);

      let construction, note;
      if (impact === 'high' || cupIdx >= 4) {
        construction = 'Encapsulation + Compression Hybrid (Bra-Sized)';
        note = 'For ' + res.us + ' under ' + impact + '-impact movement, choose a bra-sized encapsulation sports bra with individual cups, a firm moisture-wicking underband, and a hook-and-eye clasp so the band stays secure without over-tightening the straps.';
      } else if (impact === 'medium') {
        construction = cupIdx >= 3 ? 'Structured Encapsulation (Wired or Wireless)' : 'Medium-Support Compression or Molded Encapsulation';
        note = 'For ' + res.us + ' in medium-impact sessions (cycling, hiking, strength training), look for wide stabilized straps, a breathable band that stays level overhead, and smooth seams.';
      } else {
        construction = 'Soft Compression / Low-Impact Bralette';
        note = 'For ' + res.us + ' in low-impact practice (yoga, Pilates, walking), a soft wireless compression top or light encapsulation style prioritizes ribcage comfort and full range of motion.';
      }
      outStyle.textContent = construction;
      outNote.textContent = note;
    }

    form.addEventListener('submit', e => { e.preventDefault(); calc(); });
    form.addEventListener('input', calc);
    form.addEventListener('change', calc);
    calc();
  }

  function wirePlusSize(root) {
    const form = root.querySelector('form');
    const outUs = root.querySelector('[data-plus-us]');
    const outIntl = root.querySelector('[data-plus-intl]');
    const outSisters = root.querySelector('[data-plus-sisters]');
    const outGuide = root.querySelector('[data-plus-guide]');
    const outEng = root.querySelector('[data-plus-engineering]');
    if (!form) return;

    function calc() {
      const unit = form.querySelector('[name="unit"]').value;
      const ub = toInches(form.querySelector('[name="underbust"]').value, unit);
      const bust = toInches(form.querySelector('[name="bust"]').value, unit);
      if (!Number.isFinite(ub) || !Number.isFinite(bust) || bust < ub) {
        outUs.textContent = 'Check inputs';
        outIntl.textContent = '—';
        outSisters.textContent = '—';
        outEng.textContent = 'Enter a snug underbust and standing full bust to view your extended size chart.';
        return;
      }
      const res = api.calculateBraSize(ub, bust);
      const sisters = api.getSisterSizes(res.bandSize, res.cupLetter).filter(s => s.band !== res.bandSize);
      outUs.textContent = res.us;
      outIntl.textContent = 'UK ' + res.uk + ' · EU ' + res.eu + ' · FR ' + res.fr + ' · AU ' + res.au;
      outSisters.textContent = sisters.length ? sisters.map(s => s.label).join('  /  ') : 'Use brand extended chart';

      const cupIdx = Math.max(0, api.CUP_SIZES.indexOf(res.cupLetter));
      const hookNote = res.bandSize >= 38 || cupIdx >= 5
        ? 'Look for a 3-to-4-hook back closure with firm power-mesh wings so band tension distributes evenly around the torso without rolling.'
        : 'Look for a firm, level 2-to-3-hook back band on the loosest setting with breathable side wings.';
      const cupNote = cupIdx >= 4
        ? 'Seamed multi-part cups with side-support panels lift and center fullness forward more reliably than shallow molded foam cups.'
        : 'Look for smooth, flexible upper cup edges and wide, low-stretch straps that prevent shoulder digging.';
      outEng.textContent = hookNote + ' ' + cupNote;

      if (outGuide) {
        const b = res.bandSize;
        const c = String(res.cupLetter || '').toUpperCase();
        const has72 = b >= 28 && b <= 44 && b % 2 === 0 && ['AA','A','B','C','D','DD','DDD','G'].includes(c);
        const href = has72 ? ('/bra-size-guide/' + b + c.toLowerCase() + '/') : (c === 'H' ? '/bra-size-guide/h-cup/' : '/bra-size-guide/');
        outGuide.href = href;
        outGuide.textContent = has72 ? ('Open the ' + res.us + ' size guide →') : (c === 'H' ? 'Open the H cup support guide →' : 'Browse all 72 bra size guides →');
      }
    }

    form.addEventListener('submit', e => { e.preventDefault(); calc(); });
    form.addEventListener('input', calc);
    form.addEventListener('change', calc);
    calc();
  }

  const sportsRoot = document.querySelector('[data-specialty-tool="sports"]');
  if (sportsRoot) wireSports(sportsRoot);
  const plusRoot = document.querySelector('[data-specialty-tool="plus-size"]');
  if (plusRoot) wirePlusSize(plusRoot);
})(window.BraCalculator);
