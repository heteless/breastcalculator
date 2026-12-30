/* ==========================================================================
   bra-calculator-main.js — 简洁、可靠的 Calculator 核心
   --------------------------------------------------------------------------
   - 文档级 click/submit 委托 — 总是能捕获按钮
   - 不依赖 form 已被 "enhance" 过
   - 计算逻辑直接调用 window.BraCalculator
   - 总是显示 celebration 卡片
   ========================================================================== */
(function (){'use strict';

var BC = (typeof window !== 'undefined' && window.BraCalculator) || null;
if (!BC){console.warn('[bc-main] BraCalculator not loaded');return;}

function $(sel, ctx){return (ctx || document).querySelector(sel);}
function $$(sel, ctx){return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));}

/* ──────────────────────────────────────────────────────────
   优雅状态指示器 — 不暴露任何后端细节
   ────────────────────────────────────────────────────────── */
function setStatus(type, message, subMessage){
  var el = document.getElementById('bc-debug');
  if (!el) return;
  if (message == null){
    el.hidden = true;
    el.innerHTML = '';
    return;
  }
  el.hidden = false;
  var iconMap = { ready: '✓', success: '✓', error: '!', loading: '·' };
  var icon = iconMap[type] || '✓';
  var sub = subMessage ? '<span class="bc-debug-sub">' + subMessage + '</span>' : '';
  el.className = 'bc-debug bc-debug-' + type;
  el.innerHTML =
    '<span class="bc-debug-mark" aria-hidden="true">' + icon + '</span>' +
    '<span class="bc-debug-body">' +
      '<span class="bc-debug-msg">' + message + '</span>' +
      sub +
    '</span>';
}



function readForm(form){
  var ub = $('input[name="underbust"],#underbust', form);
  var b  = $('input[name="bust"],#bust', form);
  var u  = $('select#unit,select[name="unit"]', form);
  if (!ub || !b) return null;
  return {
    ub: parseFloat(ub.value),
    bust: parseFloat(b.value),
    unit: (u && u.value) || 'inches',
    ubEl: ub, bEl: b, uEl: u
  };
}

function unitKey(s){return s === 'inches' || s === 'inch' ? 'inch' : (s === 'centimeters' || s === 'cm') ? 'cm' : (s === 'millimeters' || s === 'mm') ? 'mm' : 'inch';}

function getResultEl(form){
  return $('#size-result', form.parentElement) || $('.calc-result', form.parentElement) || $('[data-result]', form.parentElement) || document.getElementById('size-result');
}

function getSisterContainer(form){
  return $('[data-sister-sizes]', form.parentElement);
}

function getBrandResult(form){
  return $('[data-brand-result]', form.parentElement);
}

function getBrandSelect(form){
  return $('select#brand', form) || $('select#brand', form.parentElement) || document.getElementById('brand');
}

function populateBrandSelect(){
  if (typeof BC === 'undefined' || !BC.BRAND_DATABASE) return;
  var sel = document.getElementById('brand');
  if (!sel) return;
  if (sel.dataset.bcPopulated === '1') return;
  sel.dataset.bcPopulated = '1';
  /* 按 region 分组 (clean editorial labels, zero flag emojis) */
  var groups = {
    'US': { label: 'United States', items: [] },
    'UK': { label: 'United Kingdom', items: [] },
    'EU': { label: 'Europe (EU)', items: [] },
    'AU': { label: 'Australia', items: [] },
    'NZ': { label: 'New Zealand', items: [] },
    'CA': { label: 'Canada', items: [] }
  };
  var keys = Object.keys(BC.BRAND_DATABASE);
  for (var i = 0; i < keys.length; i++){
    var k = keys[i];
    if (k === 'standard') continue;
    var b = BC.BRAND_DATABASE[k];
    var g = b.region;
    if (g === 'CA/US') g = 'CA';
    if (g === 'AU/NZ') g = 'AU';
    if (!groups[g]) g = 'US';
    groups[g].items.push({ key: k, brand: b });
  }
  /* 排序:按品牌名字 */
  for (var gk in groups){
    if (groups[gk].items){
      groups[gk].items.sort(function(a, b){
        return a.brand.name.localeCompare(b.brand.name);
      });
    }
  }
  /* 清空后插入分组 */
  sel.innerHTML = '';
  var defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = '— Select a brand for tailored fit —';
  sel.appendChild(defaultOpt);
  var groupOrder = ['US','UK','EU','AU','NZ','CA'];
  for (var oi = 0; oi < groupOrder.length; oi++){
    var gname = groupOrder[oi];
    var g = groups[gname];
    if (!g || !g.items || g.items.length === 0) continue;
    var og = document.createElement('optgroup');
    og.label = g.label;
    for (var j = 0; j < g.items.length; j++){
      var item = g.items[j];
      var opt = document.createElement('option');
      opt.value = item.key;
      opt.textContent = item.brand.name + (item.brand.country ? ' · ' + item.brand.country : '');
      og.appendChild(opt);
    }
    sel.appendChild(og);
  }
  /* 监听选择,实时显示品牌提示并同步法式字母徽章选择态 */
  var FEATURED_MONOGRAMS = [
    { key: 'victorias-secret', code: 'VS', short: "Victoria's Secret", bg: '#f4dfe3', fg: '#7d3844' },
    { key: 'wacoal',           code: 'Wa', short: 'Wacoal',            bg: '#f3e9df', fg: '#66493a' },
    { key: 'panache',          code: 'Pa', short: 'Panache',           bg: '#ece3e8', fg: '#653c4f' },
    { key: 'chantelle',        code: 'Ch', short: 'Chantelle',         bg: '#f5ece0', fg: '#704f32' },
    { key: 'skims',            code: 'Sk', short: 'SKIMS',             bg: '#ede2d8', fg: '#5e473b' },
    { key: 'thirdlove',        code: 'TL', short: 'ThirdLove',         bg: '#f7e8e6', fg: '#81434c' },
    { key: 'freya',            code: 'Fr', short: 'Freya',             bg: '#f1e1e3', fg: '#743d46' },
    { key: 'elomi',            code: 'El', short: 'Elomi',             bg: '#ede0d9', fg: '#5d3e34' },
    { key: 'natori',           code: 'Na', short: 'Natori',            bg: '#f6eadf', fg: '#73513a' },
    { key: 'aerie',            code: 'Ae', short: 'Aerie',             bg: '#f6e8e4', fg: '#7a4c44' },
    { key: 'savage-x-fenty',   code: 'SX', short: 'Savage X',          bg: '#ebe0e6', fg: '#5d3448' },
    { key: 'lululemon',        code: 'LL', short: 'Lululemon',         bg: '#eee5e3', fg: '#694346' }
  ];
  var chips = [];
  var clearBtn = null;
  var field = sel.closest('.bc-brand-field');
  if (field && !field.querySelector('.bc-maison-picker')) {
    var picker = document.createElement('div');
    picker.className = 'bc-maison-picker';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Featured lingerie houses');
    var grid = document.createElement('div');
    grid.className = 'bc-maison-grid';
    FEATURED_MONOGRAMS.forEach(function(m){
      if (!BC.BRAND_DATABASE[m.key]) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bc-maison-chip';
      btn.dataset.brandKey = m.key;
      btn.setAttribute('aria-pressed', 'false');
      btn.style.setProperty('--mm-bg', m.bg);
      btn.style.setProperty('--mm-fg', m.fg);
      var mono = document.createElement('span');
      mono.className = 'bc-maison-monogram';
      mono.setAttribute('aria-hidden', 'true');
      mono.textContent = m.code;
      var labelEl = document.createElement('span');
      labelEl.className = 'bc-maison-name';
      labelEl.textContent = m.short;
      btn.appendChild(mono);
      btn.appendChild(labelEl);
      btn.addEventListener('click', function(){
        sel.value = sel.value === m.key ? '' : m.key;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      grid.appendChild(btn);
      chips.push(btn);
    });
    picker.appendChild(grid);
    var sub = document.createElement('div');
    sub.className = 'bc-maison-sublabel';
    var subText = document.createElement('span');
    subText.textContent = 'Or choose from all ' + (keys.length - 1) + ' houses below';
    sub.appendChild(subText);
    clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'bc-maison-clear';
    clearBtn.textContent = 'Clear';
    clearBtn.hidden = true;
    clearBtn.addEventListener('click', function(){
      sel.value = '';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    sub.appendChild(clearBtn);
    picker.appendChild(sub);
    sel.parentNode.insertBefore(picker, sel);
  }
  function syncBrandPicker(){
    var v = sel.value;
    for (var ci = 0; ci < chips.length; ci++){
      chips[ci].setAttribute('aria-pressed', String(chips[ci].dataset.brandKey === v));
    }
    if (clearBtn) clearBtn.hidden = !v;
    var hint = document.getElementById('brand-hint');
    if (!hint) return;
    var b = BC.BRAND_DATABASE[v];
    if (b){
      hint.textContent = b.specialty + ' — ' + b.fit;
    } else {
      hint.textContent = 'Optional brand adjustments are estimates. Check the brand’s size chart.';
    }
  }
  sel.addEventListener('change', syncBrandPicker);
  syncBrandPicker();
}

/* ──────────────────────────────────────────────────────────
   Quick Fill — 美国女性最常见尺码快捷填充
   ────────────────────────────────────────────────────────── */
/* Quick Fill 数据集 — 必须与 calculateBraSize 严格自洽
   算法: band = round(ub) → 偶数; diff = bust - band; cup = diff
   每条数据都按此反推 ub/bust, 确保 size 标签就是实际计算结果 */
var QUICK_FILL_DATA = [
  /* 32A: 小号底围(ub 30, band=30+1=31→32, diff=1, A) */
  { size: '32A',  ub: 31, bust: 33, body: 'Petite',     desc: 'Petite' },
  /* 34B: 标准底围(ub 33, band=33+1=34, diff=2, B) */
  { size: '34B',  ub: 33, bust: 36, body: 'Slim avg',   desc: 'Slim avg' },
  /* 36C: US 最常见尺码(ub 35, band=35+1=36, diff=3, C) */
  { size: '36C',  ub: 35, bust: 39, body: 'US avg',     desc: 'US avg', highlight: true },
  /* 34DD: 瘦底围大杯(ub 33, band=34, diff=5, DD) */
  { size: '34DD', ub: 33, bust: 39, body: 'Slim+cup',   desc: 'Slim+cup' },
  /* 38C: 大底围标准杯(ub 37, band=37+1=38, diff=3, C) */
  { size: '38C',  ub: 37, bust: 41, body: 'Fuller',     desc: 'Fuller' },
  /* 40B: 大底围小杯(ub 39, band=39+1=40, diff=2, B) */
  { size: '40B',  ub: 39, bust: 42, body: 'Plus',       desc: 'Plus' }
];

function renderQuickFill(form){
  if (form.hasAttribute('data-compact')) return;
  if (form.querySelector('.bc-quick-templates')) return; /* 已存在 */
  var container = document.createElement('div');
  container.className = 'bc-quick-templates';
  /* 标题 + 装饰线 */
  var label = document.createElement('div');
  label.className = 'bc-quick-label';
  label.innerHTML = '<span class="bc-quick-label-text">Quick fill</span>';
  container.appendChild(label);
  /* 6 个 chip 网格 */
  var grid = document.createElement('div');
  grid.className = 'bc-quick-grid';
  for (var i = 0; i < QUICK_FILL_DATA.length; i++){
    (function(item){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bc-quick-btn' + (item.highlight ? ' bc-quick-btn-avg' : '');
      btn.setAttribute('aria-label', 'Use ' + item.size + ' (' + item.body + ')');
      btn.innerHTML =
        '<span class="bc-quick-size">' + item.size + '</span>' +
        '<span class="bc-quick-hint">' + item.desc + '</span>';
      btn.addEventListener('click', function(){
        var ub = document.getElementById('underbust');
        var b  = document.getElementById('bust');
        var unit = document.getElementById('unit');
        /* Quick Fill 数据以英寸为基准: 如果当前选择 cm, 转换并填入 */
        var curUnit = (unit && unit.value) || 'inches';
        var ubVal = item.ub;
        var bVal  = item.bust;
        if (curUnit === 'cm'){
          /* inch -> cm: 保留 1 位小数 */
          ubVal = Math.round(item.ub * 2.54 * 10) / 10;
          bVal  = Math.round(item.bust * 2.54 * 10) / 10;
        }
        if (ub) {
          ub.value = ubVal;
          /* 触发 input 事件 → 联动 Live Preview + 输入框高亮 */
          ub.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (b) {
          b.value = bVal;
          b.dispatchEvent(new Event('input', { bubbles: true }));
        }
        /* unit.value 不强制覆盖 — 保留用户选择, 通过 setUnit 同步 UI */
        if (window.__bcMain && window.__bcMain.setUnit){
          window.__bcMain.setUnit(curUnit);
        }
        /* 高亮被点击的 */
        var all = container.querySelectorAll('.bc-quick-btn');
        for (var k = 0; k < all.length; k++) all[k].classList.remove('bc-quick-btn-active');
        btn.classList.add('bc-quick-btn-active');
        /* 立即计算 */
        runCalculation(form);
      });
      grid.appendChild(btn);
    })(QUICK_FILL_DATA[i]);
  }
  container.appendChild(grid);
  /* 插到 Calculate 按钮之前(在 .calc-actions 之前) */
  var actions = form.querySelector('.calc-actions');
  if (actions) form.insertBefore(container, actions);
  else form.appendChild(container);
}

/* 确保 celebrate 卡片存在 */
function ensureCelebrate(form, resultEl){
  var existing = $('.bc-celebrate', resultEl);
  if (existing) return existing;
  if (!resultEl) return null;
  var cel = document.createElement('div');
  cel.className = 'bc-celebrate';
  cel.hidden = true;
  cel.innerHTML =
    '<div class="bc-celebrate-confetti" aria-hidden="true"></div>' +
    '<div class="bc-celebrate-icon" id="size-icon">✨</div>' +
    '<div class="bc-celebrate-eyebrow">Your starting size</div>' +
    '<div class="bc-celebrate-size-wrap">' +
      '<div class="bc-celebrate-size" id="size-us-3">—</div>' +
      '<div class="bc-celebrate-rare-pct" id="size-rare">—</div>' +
    '</div>' +
    '<div class="bc-celebrate-headline" id="size-headline">—</div>' +
    '<div class="bc-celebrate-sub" id="size-sub">—</div>' +
    '<div class="bc-celebrate-styles">' +
      '<div class="bc-celebrate-styles-title">Styles we love on you</div>' +
      '<div class="bc-celebrate-styles-list" id="size-styles">—</div>' +
    '</div>' +
    '<div class="bc-celebrate-sizes-card">' +
      '<div class="bc-celebrate-sizes-head">' +
        '<div class="bc-celebrate-sizes-title">Your recommended size, by region</div>' +
        '<div class="bc-celebrate-sizes-sub">Built from US standards, then mapped to UK, EU, France, Australia, New Zealand, India, and Canada — for the brands that ship to your door.</div>' +
      '</div>' +
      '<div class="bc-celebrate-sizes-grid" id="size-regions">' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">US</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-us-2">—</div>' +
        '</div>' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">UK</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-uk-2">—</div>' +
        '</div>' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">EU</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-eu-2">—</div>' +
        '</div>' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">FR/BE</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-fr-2">—</div>' +
        '</div>' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">AU</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-au-2">—</div>' +
        '</div>' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">NZ</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-nz-2">—</div>' +
        '</div>' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">India</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-india-2">—</div>' +
        '</div>' +
        '<div class="bc-celebrate-size-region">' +
          '<div class="bc-celebrate-size-region-name">Canada</div>' +
          '<div class="bc-celebrate-size-region-value" id="size-canada-2">—</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<p><a href="/about/#accuracy">How to interpret your result</a></p>' +
    '<div class="bc-celebrate-brand-card" id="size-brand-card" hidden>' +
      '<div class="bc-celebrate-brand-head">' +
        '<div class="bc-celebrate-brand-title">Brand-specific size</div>' +
        '<div class="bc-celebrate-brand-sub" id="size-brand-sub">—</div>' +
      '</div>' +
      '<div class="bc-celebrate-brand-grid" id="size-brand-grid"></div>' +
      '<div class="bc-celebrate-brand-info" id="size-brand-info" hidden></div>' +
    '</div>' +
    '<div class="bc-next-journey" id="size-next-journey" hidden></div>' +
    '<div class="bc-celebrate-actions">' +
      '<button type="button" class="bc-celebrate-action bc-celebrate-action-primary" data-bc-action="print">' +
        '<span aria-hidden="true">🖨</span><span>Print my size</span>' +
      '</button>' +
      '<button type="button" class="bc-celebrate-action" data-bc-action="share">' +
        '<span aria-hidden="true">↗</span><span>Share</span>' +
      '</button>' +
      '<button type="button" class="bc-celebrate-action bc-celebrate-action-reset" data-bc-action="reset">' +
        '<span aria-hidden="true">↺</span><span>Start Over</span>' +
      '</button>' +
    '</div>' +
    '<div class="bc-celebrate-tip" id="size-tip">—</div>' +
    '<div class="bc-celebrate-privacy">' +
      '<span class="bc-celebrate-privacy-icon" aria-hidden="true">🔒</span>' +
      '<span>Your measurements never leave your device. Processed entirely in your browser — no accounts, no tracking, no data uploaded, ever.</span>' +
    '</div>';
  /* 插到 .size-primary 之前 */
  var primary = $('.size-primary', resultEl);
  if (primary) resultEl.insertBefore(cel, primary);
  else resultEl.insertBefore(cel, resultEl.firstChild);
  return cel;
}

/* Fire confetti */
function fireConfetti(host){
  if (!host) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  host.innerHTML = '';
  var colors = ['#d4a574','#8b6f5f','#c8956d','#a07856','#6b5344','#f0d4a8','#fff2d8'];
  var shapes = ['●','◆','★','✦','❀','✿'];
  var n = 28;
  for (var i = 0; i < n; i++){
    var p = document.createElement('span');
    p.className = 'bc-confetti-piece';
    p.textContent = shapes[i % shapes.length];
    p.style.position = 'absolute';
    p.style.left = (Math.random() * 100) + '%';
    p.style.top = '-20px';
    p.style.color = colors[i % colors.length];
    p.style.fontSize = (10 + Math.random() * 14) + 'px';
    p.style.animation = 'bcConfettiFall ' + (1.6 + Math.random() * 1.6) + 's ' + (Math.random() * 0.4) + 's cubic-bezier(0.45,0.05,0.55,0.95) forwards';
    p.style.zIndex = '1';
    host.appendChild(p);
    (function(el){setTimeout(function(){if (el && el.parentNode) el.parentNode.removeChild(el);}, 3600);})(p);
  }
}

/* Insignts data (minimal subset needed) */
var SIZE_INSIGHTS = {
  'AA':{icon:'✦',mood:'Delicate & graceful',styles:['Bralettes','Wireless triangle cups','Lightly-lined t-shirt bras','Plunge styles for V-necks']},
  'A': {icon:'✦',mood:'Effortless & feminine',styles:['Push-up plunge','Demi-cup','Lace-trim bralettes','Front-close styles']},
  'B': {icon:'✦',mood:'Naturally classic',styles:['Balconette','T-shirt bra','Strapless','Lace demi']},
  'C': {icon:'✦',mood:'Confident & iconic',styles:['Full-coverage T-shirt','Demi','Plunge','Push-up','Strapless']},
  'D': {icon:'✦',mood:'Bold & sculptural',styles:['Full-coverage','Side-support','Lace balconette','Strapless with grip']},
  'DD':{icon:'✦',mood:'Sculptural & statement',styles:['Side-support','Full-coverage lace','Wide-strap T-shirt','Minimizer under T-shirts']},
  'DDD':{icon:'✦',mood:'Powerful & celebrated',styles:['4-hook band','Wide cushioned straps','Side-support','Forward-seam full cup']},
  'G': {icon:'✦',mood:'Powerful & celebrated',styles:['Full-cup bra','Wide band with 4+ hooks','Side-support','Sports bra with encapsulation']},
  'H': {icon:'✦',mood:'Red-carpet worthy',styles:['Full-cup (no padding)','Wide side panels','Cushioned straps','Longline for support']},
  'I': {icon:'✦',mood:'Rare & sculpted',styles:['Specialty full-cup','Custom longline','Wide-strapped sports','Front-close for ease']},
  'J': {icon:'✦',mood:'Regal',styles:['Bespoke or custom','Full-cup lace','Longline','Sports encapsulation']},
  'K': {icon:'✦',mood:'Strong & celebrated',styles:['Custom only','Full-cup','Reinforced strap','Bespoke longline']}
};
function buildCelebrationMessage(us){
  return {
    headline: 'A starting size for your next fitting',
    sub: 'Try ' + us + ' in the style you want. The cups should sit smoothly without spilling or gaping.'
  };
}

function fillEl(form, id, val){
  /* Try multiple lookups to be bulletproof */
  var el = document.getElementById(id);
  if (!el && form && form.parentElement) el = form.parentElement.querySelector('#' + id);
  if (!el && form) el = form.querySelector('#' + id);
  if (el) el.textContent = val;
  return !!el;
}

function fillAll(form, result){
  var fields = {
    'size-us': result.us,
    'size-uk': result.uk,
    'size-eu': result.eu,
    'size-fr': result.fr,
    'size-au': result.au,
    'size-india': result.india,
    'size-nz': result.nz,
    'size-canada': result.canada,
    'cup-diff': result.cupLetter,
    'cup-diff-value': result.cupDiff,
    'size-recommendation': BC.getBraRecommendation(result.cupLetter, result.bandSize)
  };
  for (var id in fields) fillEl(form, id, fields[id]);
  // Cup-diff explanation
  var elDiffExp = document.getElementById('cup-diff-explain');
  if (elDiffExp) elDiffExp.textContent = 'Bust is ' + result.cupDiff + '″ larger than band = ' + result.cupLetter + ' cup';
}

function updateFitDiagram(resultEl, result, underbustInches, bustInches, inputUnit){
  var diagram = resultEl.querySelector('[data-fit-diagram]');
  if (!diagram) return;

  var isMetric = inputUnit === 'cm' || inputUnit === 'mm';
  var unit = isMetric ? 'cm' : 'in';
  var factor = isMetric ? 2.54 : 1;
  var tick = isMetric ? 20 : 10;
  var upper = Math.ceil(Math.max(underbustInches, result.bandSize, bustInches) * factor / tick) * tick;
  var format = new Intl.NumberFormat('en-US', {maximumFractionDigits: 1});
  var values = {underbust: underbustInches, band: result.bandSize, bust: bustInches};
  Object.keys(values).forEach(function(key){
    var row = diagram.querySelector('[data-diagram-row="' + key + '"]');
    var value = values[key] * factor;
    row.querySelector('[data-diagram-value]').textContent = format.format(value) + ' ' + unit;
    row.querySelector('.home-diagram-track span').style.width = (value / upper * 100) + '%';
  });
  diagram.querySelector('[data-diagram-size]').textContent = result.us + ' · US chart';
  var difference = Number(result.cupDiff);
  var diffLabel = format.format(difference) + ' in';
  if (isMetric) diffLabel += ' (' + format.format((bustInches - result.bandSize) * factor) + ' cm)';
  diagram.querySelector('[data-diagram-difference]').textContent = diffLabel + ' · ' + result.cupLetter + ' cup';
  diagram.querySelector('[data-diagram-midpoint]').textContent = format.format(upper / 2);
  diagram.querySelector('[data-diagram-end]').textContent = format.format(upper) + ' ' + unit;
  diagram.hidden = false;
}

function renderSisterSizes(container, bandSize, cupLetter){
  if (!container || !BC.getSisterSizes) return;
  var sisters = BC.getSisterSizes(bandSize, cupLetter);
  if (!sisters || sisters.length === 0){container.innerHTML = '';return;}
  var html = '<div class="bc-sister-sizes">';
  html += '<h4 class="bc-sister-title">Sister Sizes <span class="bc-sister-hint">(equivalent cup volume)</span></h4>';
  html += '<ul class="bc-sister-list" role="list">';
  for (var i = 0; i < sisters.length; i++){
    var s = sisters[i];
    var cls = 'bc-sister-item' + (s.primary ? ' bc-sister-primary' : '');
    html += '<li class="' + cls + '">';
    html += '<span class="bc-sister-band">' + s.band + '</span>';
    html += '<span class="bc-sister-cup">' + s.cup + '</span>';
    if (s.primary) html += '<span class="bc-sister-badge">Your size</span>';
    html += '</li>';
  }
  html += '</ul></div>';
  container.innerHTML = html;
}

function setLoading(form, loading){
  var btn = form.querySelector('button[type="submit"]');
  if (!btn) return;
  if (loading){
    btn.disabled = true;
    btn.dataset.origText = btn.textContent;
    btn.innerHTML = '<span class="bc-spinner" aria-hidden="true"></span><span>Calculating</span>';
    btn.classList.add('is-loading');
  } else {
    btn.disabled = false;
    if (btn.dataset.origText) btn.textContent = btn.dataset.origText;
    btn.classList.remove('is-loading');
  }
}

function flashSuccess(form){
  var result = getResultEl(form);
  if (!result) return;
  result.classList.add('bc-flash-success');
  setTimeout(function(){result.classList.remove('bc-flash-success');},1200);
}

/* 记录当前用户原始尺码, 供 "返回" 交互使用 */
var _userOriginalSize = null;
/* ─── Task 7: GA4 事件追踪 (统一包装) ─── */
function bcTrack(eventName, params){
  try {
    if (typeof window.gtag === 'function'){
      window.gtag('event', eventName, params || {});
    }
  } catch (err){
    /* 静默失败, 不影响主流程 */
  }
}

/* hover debounce 状态 — 防止 hover 事件刷屏 */
var _hoverFired = {};

function renderSisterComparator(result){
  /* Live-update the Sister Size Comparator panel
     每张卡显示: 角色标签 / 尺码 / 底围长度 / 体积 / 罩杯投影 / 迷你 SVG
     支持点击姐妹尺码切换中心 (真实交互, 影响后续渲染) */
  try {
    if (!BC || !BC.getSisterSizes){
      console.warn('[bc-main] BC.getSisterSizes missing');
      return;
    }
    /* 保存用户原始尺码 (首次计算时) */
    if (!_userOriginalSize){
      _userOriginalSize = { band: result.bandSize, cup: result.cupLetter };
    }
    var sisters = BC.getSisterSizes(result.bandSize, result.cupLetter) || [];
    var emptyEl = document.getElementById('bc-history-empty');
    var activeEl = document.getElementById('bc-history-list');
    if (!activeEl){
      console.warn('[bc-main] #bc-history-list not found');
      return;
    }
    if (emptyEl){
      emptyEl.classList.add('bc-compass-hidden');
      emptyEl.setAttribute('hidden', '');
    }
    activeEl.classList.remove('bc-compass-hidden');
    activeEl.removeAttribute('hidden');
    activeEl.style.display = 'block';
    /* 同步 #bc-compass-instrument 的可见性(它与 #bc-history-list 平级, 不受 common.js 销毁) */
    var instrumentEl = document.getElementById('bc-compass-instrument');
    if (instrumentEl){
      instrumentEl.classList.remove('bc-compass-hidden');
      instrumentEl.removeAttribute('hidden');
      instrumentEl.style.display = 'block';
    }

    /* 当前选中 (与 form 同步) 的 primary */
    var currentPrimary = { band: result.bandSize, cup: result.cupLetter };

    /* 渲染 7 张姐妹卡 (extended + sister + you + sister + extended) */
    var sistersEl = document.getElementById('bc-compass-sisters');
    if (sistersEl){
      var shtml = '';
      for (var i = 0; i < sisters.length; i++){
        shtml += buildSisterCardHtml(sisters[i], i, sisters.length, _userOriginalSize, true);
      }
      sistersEl.innerHTML = shtml;
      /* 移动端 (<= 540px) 强制 inline grid 布局, 避免 CSS 顺序覆盖问题 */
      if (window.innerWidth <= 540){
        applyMobileSisterGrid(sistersEl);
      }
      bindSisterCardClicks(sistersEl);
      bindSisterCheckClicks(sistersEl);
      bindSisterHoverTrack(sistersEl);
    }

    /* Task 5: 渲染换算条 */
    renderConversionRibbon(currentPrimary.band, currentPrimary.cup);

    /* 渲染汇总 + "返回原尺码" 链接 + 行动召唤 */
    renderSisterSummary(sisters, currentPrimary.band, currentPrimary.cup);

    /* Task 7: 首次进入视口打 section_view (IntersectionObserver) */
    ensureSisterSectionObserver();

    /* 滚动到 comparator */
    setTimeout(function(){
      var frame = document.querySelector('.bc-history-frame');
      if (frame && frame.scrollIntoView){
        frame.scrollIntoView({behavior: 'smooth', block: 'center'});
      }
    }, 600);
  } catch (err){
    console.error('[bc-main] renderSisterComparator error:', err);
  }
}

/* ──────────────────────────────────────────────────────────
   buildSisterCardHtml — 共享的单卡渲染逻辑
   设计目标:
     1) 优雅的尺寸视觉: 数字 + 斜体小字母
     2) 真实可点击: 姐妹卡有 cursor: pointer + ARIA
     3) 内容完整: 显示体积 / 底围 / 投影 三个数据
     4) "your size" badge 区分用户原尺码
   ────────────────────────────────────────────────────────── */
function buildSisterCardHtml(ss, i, total, userOriginal, withSpin){
  /* 7 张: i=1,2,total-2,total-3 为 sister; 其他为 extended; primary 为 you */
  var role = ss.primary ? 'you' : ((i >= 1 && i <= 2) || (i >= total - 3 && i <= total - 2) ? 'sister' : 'extended');
  /* roleLbl 保持简洁, 配合 offset 标签传达完整信息:
     - YOU (center)  + ▼
     - SISTER (邻近)  + optional offset
     - EXTENDED (远端) + "±3 sizes" 标签 */
  var roleLbl = ss.primary ? 'YOU' : (role === 'sister' ? 'SISTER' : 'EXTENDED');

  var bandCm = (ss.band * 2.54).toFixed(1).replace(/\.0$/, '');
  var isUserOriginal = userOriginal && (ss.band === userOriginal.band && ss.cup === userOriginal.cup);
  var clickable = (!ss.primary) ? ' bc-compass-sister-clickable' : '';
  var origMark = (isUserOriginal && !ss.primary) ? ' <span class="bc-compass-sister-original">your size</span>' : '';
  var ariaLabel = 'Sister size ' + ss.label + (ss.primary ? ' (your size)' : ', click to make primary');

  /* YOU 卡顶部小三角指示 (文本版, 不用 SVG) */
  var youIndicator = ss.primary ? '<span class="bc-compass-sister-pointer" aria-hidden="true">▼</span>' : '';

  /* ─── 简化版换算 — 只显示 US + EU 底围数字 (杯字母已在卡顶显示) ───
     关键: 整张卡的换算行宽度 = 2 块 + 间距, 只显示底围数字 (28 / 60)
     杯字母从卡顶推断, 避免文字溢出 */
  var conv = BC.getSisterSizeConversion ? BC.getSisterSizeConversion(ss.band, ss.cup) : null;
  var convHtml = '';
  if (conv){
    /* 从 '60F' 提取 '60' 底围部分 */
    var usBand = (conv.us.match(/^\d+/) || [''])[0];
    var euBand = (conv.eu.match(/^\d+/) || [''])[0];
    convHtml =
      '<span class="bc-compass-sister-conversion">' +
        '<span class="bc-compass-sister-region bc-compass-sister-region-us" title="US ' + conv.us + '">' +
          '<span class="bc-compass-sister-region-tag">US</span>' +
          '<span class="bc-compass-sister-region-num">' + usBand + '</span>' +
        '</span>' +
        '<span class="bc-compass-sister-region" title="EU ' + conv.eu + '">' +
          '<span class="bc-compass-sister-region-tag">EU</span>' +
          '<span class="bc-compass-sister-region-num">' + euBand + '</span>' +
        '</span>' +
      '</span>';
  }

  /* ─── extended 卡加 offset 辅助文字 (内联, 体积下方) ───
     关键: 7 张卡 -3..+3 offset, 显示真实偏移 (3/2/1/0/1/2/3 sizes from you)
     比 "±1 cup" 准确, 用户能一眼看出离自己多近 */
  var comfort = '';
  if (role === 'extended' && !isUserOriginal){
    /* 每个 band step = 2 inches = 1 size
       7 张卡 -3..+3, 但 band 是 2 inches/step
       28DDD band=28 vs 34, 差 -6 inches = -3 sizes (正确) */
    var offset = Math.abs(ss.band - userOriginal.band) / 2;
    var adjLabel = (offset === 1) ? 'size' : 'sizes';
    comfort = '<span class="bc-compass-sister-comfort" title="' + offset + ' ' + adjLabel + ' from your band ' + userOriginal.band + '">±' + offset + ' ' + adjLabel + '</span>';
  }

  /* ─── 对比 + 图标 (仅非 primary 卡) ─── */
  var check = '';
  if (!ss.primary){
    check = '<span class="bc-compass-sister-check" role="button" tabindex="0" aria-label="Add ' + ss.label + ' to compare" data-action="compare">+</span>';
  }
  /* tap-to-switch 提示 — hover 时显示, 引导用户点击 */
  var tapHint = (!ss.primary) ? '<span class="bc-compass-sister-tap-hint">tap to switch</span>' : '';

  return '<button type="button" class="bc-compass-sister bc-compass-sister-' + role + clickable + '"' +
         ' data-band="' + ss.band + '" data-cup="' + ss.cup + '" data-role="' + role + '"' +
         ' data-index="' + i + '"' +
         ' aria-label="' + ariaLabel + '">' +
         check +
         '<span class="bc-compass-sister-role">' + roleLbl + '</span>' +
         youIndicator +
         '<span class="bc-compass-sister-size"><span class="bc-compass-sister-size-band">' + ss.band + '</span><span class="bc-compass-sister-size-cup">' + ss.cup + '</span></span>' +
         '<span class="bc-compass-sister-band">' + bandCm + ' cm</span>' +
         convHtml + comfort + origMark + tapHint +
         '</button>';
}

/* applyMobileSisterGrid — 移动端强制 inline grid 布局
   原因: CSS 中 540px 媒体查询虽存在, 但因 main.css 中多个 540px 规则相互覆盖,
         导致 display:grid 在某些情况下失效. 用 JS 强制 inline style 绕过.
   新设计: 顶部 = role + check 同行, 中部 = size 居中, 下部 = volume/band/conversion/comfort 居中 */
function applyMobileSisterGrid(sistersEl){
  if (!sistersEl) return;
  sistersEl.style.setProperty('display', 'grid', 'important');
  sistersEl.style.setProperty('grid-template-columns', '1fr', 'important');
  sistersEl.style.setProperty('gap', '8px', 'important');
  sistersEl.style.setProperty('padding', '0 4px', 'important');
  var cards = sistersEl.querySelectorAll('.bc-compass-sister');
  for (var i = 0; i < cards.length; i++){
    var card = cards[i];
    card.style.setProperty('display', 'grid', 'important');
    card.style.setProperty('grid-template-columns', '1fr auto', 'important');
    card.style.setProperty('grid-template-rows', 'auto auto auto auto auto', 'important');
    card.style.setProperty('align-items', 'center', 'important');
    card.style.setProperty('padding', '10px 12px', 'important');
    card.style.setProperty('text-align', 'center', 'important');
    card.style.setProperty('gap', '3px 8px', 'important');
    card.style.setProperty('border-radius', '10px', 'important');

    var role = card.querySelector('.bc-compass-sister-role');
    if (role){
      role.style.setProperty('grid-column', '1', 'important');
      role.style.setProperty('grid-row', '1', 'important');
      role.style.setProperty('align-self', 'center', 'important');
      role.style.setProperty('justify-self', 'start', 'important');
      role.style.setProperty('font-size', '0.46rem', 'important');
      role.style.setProperty('font-weight', '700', 'important');
      role.style.setProperty('letter-spacing', '0.16em', 'important');
      role.style.setProperty('min-width', '0', 'important');
      role.style.setProperty('text-align', 'left', 'important');
      role.style.setProperty('color', '#b89580', 'important');
      role.style.setProperty('margin', '0', 'important');
      role.style.setProperty('padding', '0', 'important');
    }
    var check = card.querySelector('.bc-compass-sister-check');
    if (check){
      check.style.setProperty('grid-column', '2', 'important');
      check.style.setProperty('grid-row', '1', 'important');
      check.style.setProperty('align-self', 'center', 'important');
      check.style.setProperty('justify-self', 'end', 'important');
      check.style.setProperty('width', '24px', 'important');
      check.style.setProperty('height', '24px', 'important');
      check.style.setProperty('font-size', '0.85rem', 'important');
      check.style.setProperty('position', 'static', 'important');
      check.style.setProperty('margin', '0', 'important');
    }
    if (card.classList.contains('bc-compass-sister-you')){
      card.style.setProperty('position', 'relative', 'important');
      var youPointer = card.querySelector('.bc-compass-sister-pointer');
      if (youPointer) {
        youPointer.style.setProperty('display', 'block', 'important');
        youPointer.style.setProperty('position', 'absolute', 'important');
        youPointer.style.setProperty('top', '6px', 'important');
        youPointer.style.setProperty('right', '10px', 'important');
        youPointer.style.setProperty('font-size', '0.85rem', 'important');
        youPointer.style.setProperty('color', '#b87a5a', 'important');
        youPointer.style.setProperty('margin', '0', 'important');
        youPointer.style.setProperty('z-index', '3', 'important');
      }
      var youCheck = card.querySelector('.bc-compass-sister-check');
      if (youCheck) youCheck.style.setProperty('display', 'none', 'important');
    }
    var size = card.querySelector('.bc-compass-sister-size');
    if (size){
      size.style.setProperty('grid-column', '1 / -1', 'important');
      size.style.setProperty('grid-row', '2', 'important');
      size.style.setProperty('font-size', '1.2rem', 'important');
      size.style.setProperty('font-weight', '800', 'important');
      size.style.setProperty('margin', '2px 0 4px', 'important');
      size.style.setProperty('justify-content', 'center', 'important');
      size.style.setProperty('justify-self', 'center', 'important');
      size.style.setProperty('text-align', 'center', 'important');
    }
    if (card.classList.contains('bc-compass-sister-you')){
      var youSize = card.querySelector('.bc-compass-sister-size');
      if (youSize){
        youSize.style.setProperty('font-size', '1.5rem', 'important');
        youSize.style.setProperty('margin', '4px 0 4px', 'important');
      }
    }
    var band = card.querySelector('.bc-compass-sister-band');
    if (band){
      band.style.setProperty('grid-column', '2', 'important');
      band.style.setProperty('grid-row', '3', 'important');
      band.style.setProperty('font-size', '0.78rem', 'important');
      band.style.setProperty('display', 'inline-block', 'important');
      band.style.setProperty('text-align', 'left', 'important');
      band.style.setProperty('margin', '0 0 0 6px', 'important');
      band.style.setProperty('vertical-align', 'baseline', 'important');
      band.style.setProperty('letter-spacing', '0', 'important');
      band.style.setProperty('color', '#8a6850', 'important');
      band.style.setProperty('opacity', '0.85', 'important');
      band.style.setProperty('justify-self', 'start', 'important');
    }
    var conv = card.querySelector('.bc-compass-sister-conversion');
    if (conv){
      conv.style.setProperty('grid-column', '1 / -1', 'important');
      conv.style.setProperty('grid-row', '4', 'important');
      conv.style.setProperty('justify-content', 'center', 'important');
      conv.style.setProperty('justify-self', 'center', 'important');
      conv.style.setProperty('margin', '4px 0 0', 'important');
      conv.style.setProperty('gap', '6px', 'important');
      conv.style.setProperty('font-size', '0.6rem', 'important');
    }
    var comfort = card.querySelector('.bc-compass-sister-comfort, .bc-compass-sister-original');
    if (comfort){
      comfort.style.setProperty('grid-column', '1 / -1', 'important');
      comfort.style.setProperty('grid-row', '5', 'important');
      comfort.style.setProperty('font-size', '0.6rem', 'important');
      comfort.style.setProperty('justify-self', 'center', 'important');
      comfort.style.setProperty('margin', '4px 0 0', 'important');
    }
    if (card.classList.contains('bc-compass-sister-you')){
      card.style.setProperty('padding', '12px 14px', 'important');
      var youPointer = card.querySelector('.bc-compass-sister-pointer');
      if (youPointer) youPointer.style.setProperty('display', 'block', 'important');
      var youCheck = card.querySelector('.bc-compass-sister-check');
      if (youCheck) youCheck.style.setProperty('display', 'none', 'important');
    }
  }
}

/* bindSisterCardClicks — 绑定姐妹卡点击事件 (Task 7: 加 GA4 事件) */
function bindSisterCardClicks(sistersEl){
  var btns = sistersEl.querySelectorAll('.bc-compass-sister-clickable');
  for (var j = 0; j < btns.length; j++){
    (function(btn){
      btn.addEventListener('click', function(ev){
        /* 如果点中 ✓ 按钮则忽略, 由 bindSisterCheckClicks 处理 */
        if (ev.target && ev.target.classList && ev.target.classList.contains('bc-compass-sister-check')) return;
        var b = parseInt(btn.getAttribute('data-band'), 10);
        var c = btn.getAttribute('data-cup');
        var role = btn.getAttribute('data-role') || 'sister';
        bcTrack('bc_sister_card_click', { band: String(b), cup: c, role: role });
        /* 联动效果: 点击波纹 + 切换 primary 后的波动 */
        btn.classList.add('bc-compass-sister-clicked');
        setTimeout(function(){ btn.classList.remove('bc-compass-sister-clicked'); }, 600);
        switchSisterPrimary(b, c);
      });
    })(btns[j]);
  }
}

/* bindSisterCheckClicks — 绑定对比 ✓ 按钮 (Task 4) */
function bindSisterCheckClicks(sistersEl){
  var checks = sistersEl.querySelectorAll('.bc-compass-sister-check');
  for (var j = 0; j < checks.length; j++){
    (function(ck){
      ck.addEventListener('click', function(ev){
        ev.stopPropagation();
        ev.preventDefault();
        var card = ck.closest('.bc-compass-sister');
        if (!card) return;
        toggleCompareSelection(card, ck);
      });
      ck.addEventListener('keydown', function(ev){
        if (ev.key === 'Enter' || ev.key === ' '){
          ev.preventDefault();
          ck.click();
        }
      });
    })(checks[j]);
  }
}

/* bindSisterHoverTrack — hover 追踪 (Task 7) */
function bindSisterHoverTrack(sistersEl){
  var btns = sistersEl.querySelectorAll('.bc-compass-sister');
  for (var j = 0; j < btns.length; j++){
    (function(btn){
      var hoverTimer = null;
      btn.addEventListener('mouseenter', function(){
        var key = btn.getAttribute('data-band') + btn.getAttribute('data-cup');
        if (_hoverFired[key]) return;
        hoverTimer = setTimeout(function(){
          _hoverFired[key] = true;
          bcTrack('bc_sister_card_hover', {
            band: btn.getAttribute('data-band'),
            cup: btn.getAttribute('data-cup'),
            role: btn.getAttribute('data-role') || 'sister'
          });
        }, 200);
      });
      btn.addEventListener('mouseleave', function(){
        if (hoverTimer){ clearTimeout(hoverTimer); hoverTimer = null; }
      });
    })(btns[j]);
  }
}

/* Task 4: 切换对比选择 */
var _compareSelection = []; /* {band, cup, role} */
function toggleCompareSelection(card, checkEl){
  var band = card.getAttribute('data-band');
  var cup  = card.getAttribute('data-cup');
  var role = card.getAttribute('data-role');
  /* 已选中? 取消 */
  var existIdx = -1;
  for (var i = 0; i < _compareSelection.length; i++){
    if (_compareSelection[i].band === band && _compareSelection[i].cup === cup){
      existIdx = i; break;
    }
  }
  if (existIdx >= 0){
    _compareSelection.splice(existIdx, 1);
    card.classList.remove('bc-compass-sister-checked');
    bcTrack('bc_sister_compare_cancel', { band: band, cup: cup });
    renderCompareOverlay();
    return;
  }
  /* 最多 2 张 */
  if (_compareSelection.length >= 2){
    /* 替换最早的 */
    var first = _compareSelection.shift();
    var firstCard = document.querySelector('.bc-compass-sister[data-band="' + first.band + '"][data-cup="' + first.cup + '"]');
    if (firstCard) firstCard.classList.remove('bc-compass-sister-checked');
  }
  _compareSelection.push({ band: band, cup: cup, role: role });
  card.classList.add('bc-compass-sister-checked');
  if (_compareSelection.length === 2){
    bcTrack('bc_sister_compare_start', {
      a_band: _compareSelection[0].band, a_cup: _compareSelection[0].cup,
      b_band: _compareSelection[1].band, b_cup: _compareSelection[1].cup
    });
  }
  renderCompareOverlay();
}

/* Task 4: 渲染对比覆盖卡 */
function renderCompareOverlay(){
  var overlay = document.getElementById('bc-compass-compare');
  if (!overlay) return;
  if (_compareSelection.length < 2){
    overlay.classList.add('bc-compass-hidden');
    overlay.removeAttribute('data-active');
    overlay.innerHTML = '';
    return;
  }
  var a = _compareSelection[0];
  var b = _compareSelection[1];
  var ca = BC.getSisterSizeConversion ? BC.getSisterSizeConversion(a.band, a.cup) : null;
  var cb = BC.getSisterSizeConversion ? BC.getSisterSizeConversion(b.band, b.cup) : null;
  var bandDiff = Math.abs(parseInt(a.band, 10) - parseInt(b.band, 10));
  /* Recommendation 简单规则: band 小的更紧, cup 大的更适合丰满 */
  var recommend = bandDiff === 0
    ? 'Same band — pick the one that feels snugger.'
    : (parseInt(a.band, 10) < parseInt(b.band, 10)
        ? (a.label + ' has a snugger band; ' + b.label + ' a roomier fit.')
        : (b.label + ' has a snugger band; ' + a.label + ' a roomier fit.'));
  var volDiffLabel = 'Similar capacity';
  overlay.classList.remove('bc-compass-hidden');
  overlay.setAttribute('data-active', '1');
  overlay.innerHTML =
    '<div class="bc-compass-compare-card">' +
      '<div class="bc-compass-compare-eyebrow">Compare · side by side</div>' +
      '<div class="bc-compass-compare-pair">' +
        '<span class="bc-compass-compare-side">' + a.label + '</span>' +
        '<span class="bc-compass-compare-vs">vs</span>' +
        '<span class="bc-compass-compare-side">' + b.label + '</span>' +
      '</div>' +
      '<div class="bc-compass-compare-grid">' +
        '<div class="bc-compass-compare-row"><span>Band diff</span><strong>' + bandDiff + '″</strong></div>' +
        '<div class="bc-compass-compare-row"><span>Cup volume</span><strong>' + volDiffLabel + '</strong></div>' +
        '<div class="bc-compass-compare-row"><span>A · UK/EU</span><strong>' + (ca ? ca.uk + ' / ' + ca.eu : '—') + '</strong></div>' +
        '<div class="bc-compass-compare-row"><span>B · UK/EU</span><strong>' + (cb ? cb.uk + ' / ' + cb.eu : '—') + '</strong></div>' +
        '<div class="bc-compass-compare-row bc-compass-compare-row-wide"><span>Recommendation</span><em>' + recommend + '</em></div>' +
      '</div>' +
      '<button type="button" class="bc-compass-compare-close" id="bc-compass-compare-close" aria-label="Close compare">Close</button>' +
    '</div>';
  var closeBtn = document.getElementById('bc-compass-compare-close');
  if (closeBtn){
    closeBtn.addEventListener('click', function(){
      _compareSelection = [];
      var cards = document.querySelectorAll('.bc-compass-sister-checked');
      for (var k = 0; k < cards.length; k++) cards[k].classList.remove('bc-compass-sister-checked');
      renderCompareOverlay();
    });
  }
}

/* Task 5: 渲染换算条 */
function renderConversionRibbon(band, cup){
  var ribbon = document.getElementById('bc-compass-conversion');
  if (!ribbon) return;
  var conv = BC.getSisterSizeConversion ? BC.getSisterSizeConversion(band, cup) : null;
  if (!conv){ ribbon.innerHTML = ''; return; }
  ribbon.innerHTML =
    '<span class="bc-compass-conversion-label">Region size</span>' +
    '<span class="bc-compass-conversion-region"><i>US</i><b>' + conv.us + '</b></span>' +
    '<span class="bc-compass-conversion-region"><i>UK</i><b>' + conv.uk + '</b></span>' +
    '<span class="bc-compass-conversion-region"><i>EU</i><b>' + conv.eu + '</b></span>' +
    '<span class="bc-compass-conversion-region"><i>FR</i><b>' + conv.fr + '</b></span>' +
    '<span class="bc-compass-conversion-region"><i>AU</i><b>' + conv.au + '</b></span>';
}

/* Task 7: IntersectionObserver — 一次曝光 */
var _sisterObserverInstalled = false;
function ensureSisterSectionObserver(){
  if (_sisterObserverInstalled) return;
  var el = document.getElementById('bc-compass-instrument');
  if (!el || typeof IntersectionObserver === 'undefined') return;
  _sisterObserverInstalled = true;
  try {
    var obs = new IntersectionObserver(function(entries){
      for (var i = 0; i < entries.length; i++){
        if (entries[i].isIntersecting && entries[i].target === el){
          bcTrack('bc_sister_section_view', {});
          obs.disconnect();
          break;
        }
      }
    }, { threshold: 0.2 });
    obs.observe(el);
  } catch(e){ /* noop */ }
}

/* renderSisterSummary — 渲染汇总 + 交互按钮 (Task 6: 加 action bar) */
function renderSisterSummary(sisters, currentBand, currentCup){
  var summaryEl = document.getElementById('bc-compass-summary');
  if (!summaryEl || sisters.length === 0) return;
  var first = sisters[0];
  var last = sisters[sisters.length - 1];
  var showReset = (_userOriginalSize && (_userOriginalSize.band !== currentBand || _userOriginalSize.cup !== currentCup));
  var sizeHref = '/bra-size-guide/' + currentBand + String(currentCup).toLowerCase() + '/';
  var curCode = currentBand + String(currentCup);
  var pickedCompare = Array.isArray(_compareSelection)
    ? _compareSelection.find(function(s){ return s && (s.band + String(s.cup)) !== curCode; })
    : null;
  var adjacentSister = sisters.find(function(s){ return Math.abs(s.band - currentBand) === 2; });
  var altSister = pickedCompare || adjacentSister || sisters.find(function(s){ return s.band !== currentBand || s.cup !== currentCup; });
  var altCode = altSister ? (altSister.band + String(altSister.cup)) : curCode;
  var pollHref = '/tools/bra-size-visualizer/?create_poll=1&a=' + encodeURIComponent(curCode) + '&b=' + encodeURIComponent(altCode) + '#a=' + encodeURIComponent(curCode) + '&b=' + encodeURIComponent(altCode);
  var summaryHtml =
    '<div class="bc-compass-summary-equal">' +
      '<span class="bc-compass-summary-equal-label">Similar cup capacity</span>' +
      '<span class="bc-compass-summary-equal-hint">across ' + sisters.length + ' sister sizes</span>' +
    '</div>' +
    '<div class="bc-compass-summary-range">' +
      '<span>' + first.label + '</span>' +
      '<span class="bc-compass-summary-arrow" aria-hidden="true">↔</span>' +
      '<span>' + last.label + '</span>' +
    '</div>' +
    (showReset
      ? '<button type="button" class="bc-compass-summary-back" id="bc-compass-back">' +
        '← Return to your size (' + _userOriginalSize.band + _userOriginalSize.cup + ')' +
        '</button>'
      : '<div class="bc-compass-summary-tip">Tap any sister size to explore it as the center.</div>'
    ) +
    '<div class="bc-compass-actions" style="display:flex;flex-wrap:wrap;justify-content:center;gap:.55rem">' +
      '<a class="bc-compass-action bc-compass-action-primary" id="bc-compass-action-find" href="' + sizeHref + '" data-size="' + curCode + '">' +
        '<span>Find your fit</span>' +
        '<span class="bc-compass-action-arrow" aria-hidden="true">→</span>' +
      '</a>' +
      (altCode !== curCode
        ? '<a class="bc-compass-action" href="' + pollHref + '" style="border:1px solid #8f4a53;background:#fffaf5;color:#8f4a53">' +
            '<span>Ask Friends: ' + curCode + ' vs ' + altCode + ' Poll</span>' +
          '</a>'
        : '') +
    '</div>';
  summaryEl.innerHTML = summaryHtml;
  var backBtn = document.getElementById('bc-compass-back');
  if (backBtn){
    backBtn.addEventListener('click', function(){
      if (_userOriginalSize){
        switchSisterPrimary(_userOriginalSize.band, _userOriginalSize.cup);
      }
    });
  }
  var findBtn = document.getElementById('bc-compass-action-find');
  if (findBtn){
    findBtn.addEventListener('click', function(){
      bcTrack('bc_sister_cta_findfit', { size: findBtn.getAttribute('data-size') || (currentBand + currentCup) });
    });
  }
}

function fallbackCopy(text){
  try {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showSisterToast('Copied ' + text + ' to clipboard');
  } catch(e){
    showSisterToast('Copy failed — ' + text);
  }
}

function showSisterToast(msg){
  /* 轻量 toast: 复用现有 showToast 或自定义 */
  try {
    if (typeof window.showToast === 'function'){ window.showToast(msg, 'success'); return; }
  } catch(e){}
  var t = document.getElementById('bc-compass-toast');
  if (!t){
    t = document.createElement('div');
    t.id = 'bc-compass-toast';
    t.className = 'bc-compass-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('bc-compass-toast-show');
  setTimeout(function(){ t.classList.remove('bc-compass-toast-show'); }, 1800);
}

/* 切换 sister primary — 平滑过渡动画 (fade-out → 重渲染 → fade-in + YOU 卡微弹) */
function switchSisterPrimary(band, cup){
  var sistersEl = document.getElementById('bc-compass-sisters');
  if (!sistersEl) return;
  var sisters = BC.getSisterSizes(band, cup) || [];
  /* 步骤 1: 旧卡淡出 + 轻微缩放 */
  sistersEl.classList.add('bc-compass-sisters-switching');
  setTimeout(function(){
    /* 步骤 2: 渲染新 7 张卡 */
    var shtml = '';
    for (var i = 0; i < sisters.length; i++){
      shtml += buildSisterCardHtml(sisters[i], i, sisters.length, _userOriginalSize, true);
    }
    sistersEl.innerHTML = shtml;
    bindSisterCardClicks(sistersEl);
    bindSisterCheckClicks(sistersEl);
    bindSisterHoverTrack(sistersEl);
    renderSisterSummary(sisters, band, cup);
    renderConversionRibbon(band, cup);
    /* 切换 primary 时清空对比选择 + 关闭对比卡 */
    _compareSelection = [];
    renderCompareOverlay();
    /* 步骤 3: 强制重排后移除 switching 类, 触发淡入 + YOU 卡弹跳 */
    /* eslint-disable-next-line no-unused-expressions */
    sistersEl.offsetHeight;
    sistersEl.classList.remove('bc-compass-sisters-switching');
    sistersEl.classList.add('bc-compass-sisters-entered');
    /* 联动: 新 7 张卡顺序波动入场, 形成 "波纹" 效果 */
    var allNew = sistersEl.querySelectorAll('.bc-compass-sister');
    for (var wi = 0; wi < allNew.length; wi++){
      (function(card, idx){
        setTimeout(function(){
          card.classList.add('bc-compass-sister-switch-wave');
          setTimeout(function(){ card.classList.remove('bc-compass-sister-switch-wave'); }, 700);
        }, idx * 50);
      })(allNew[wi], wi);
    }
    var youCard = sistersEl.querySelector('.bc-compass-sister-you');
    if (youCard){
      youCard.classList.add('bc-compass-sister-you-pop');
      setTimeout(function(){ youCard.classList.remove('bc-compass-sister-you-pop'); }, 700);
    }
    setTimeout(function(){ sistersEl.classList.remove('bc-compass-sisters-entered'); }, 600);
  }, 180);
}



/* ──────────────────────────────────────────────────────────
   makeStainlessCupSvg — 不锈钢齿轮刻度质感的 cup 截面图
   设计目标:
     1) 银灰金属渐变 (brushed steel / polished)
     2) 顶部高光带, 体现打磨质感
     3) 底部细密刻度齿, 体现精密仪器
     4) "you" 用玫瑰金/暖色 override, 体现用户位置
   形状 / 比例: viewBox 100x100, 与 demo 静态 SVG 完全一致
   ────────────────────────────────────────────────────────── */
function makeBraLineSvg(band, cup, role, withSpin){
  /* ─── Task 9: 更精细的形状公式 ─── */
  /* cup 字母 -> 杯顶 Y 位置(数值越小, 杯越深) */
  var CUP_TOP_Y_TABLE = { AA: 18, A: 14, B: 12, C: 10, D: 8, DD: 6, DDD: 6, E: 14, F: 8, G: 4, H: 2, I: 2, J: 2, K: 2 };
  var cupTopY = (CUP_TOP_Y_TABLE[cup] != null) ? CUP_TOP_Y_TABLE[cup] : 10;
  /* 带宽: 28->22, 30->26, 32->30, 34->34, 36->38, 38->42, 40->46 (半宽, 居中于 x=50) */
  var bandHalfW = Math.max(18, Math.min(46, 22 + (band - 28) * 2.0));
  var cx = 50;
  var left = cx - bandHalfW;
  var right = cx + bandHalfW;
  var cupBotY = 82;
  var bandTopY = 82;
  var bandBotY = 92;

  /* 配色: you 玫金, sister 暖驼, extended 浅驼 */
  var stroke, fill, hi, strap, gradId;
  if (role === 'you'){
    stroke = '#b87a5a'; fill = 'rgba(245, 184, 150, 0.20)';
    hi = 'rgba(255, 230, 215, 0.7)'; strap = '#d68b6c';
    gradId = 'bcBraYouGrad';
  } else if (role === 'sister'){
    stroke = '#8a6850'; fill = 'rgba(232, 200, 168, 0.10)';
    hi = 'rgba(255, 245, 232, 0.6)'; strap = '#a88560';
    gradId = 'bcBraSisterGrad';
  } else {
    stroke = '#9c8268'; fill = 'rgba(220, 195, 165, 0.08)';
    hi = 'rgba(250, 240, 225, 0.4)'; strap = '#b89770';
    gradId = 'bcBraExtGrad';
  }

  var cupPath =
    'M ' + left + ' ' + cupBotY +
    ' C ' + left + ' ' + (cupBotY - 28) + ' 50 ' + (cupTopY - 6) + ' 50 ' + cupTopY +
    ' C 50 ' + (cupTopY - 6) + ' ' + right + ' ' + (cupBotY - 28) + ' ' + right + ' ' + cupBotY + ' Z';

  var cupStroke = role === 'you' ? 2.2 : 1.8;
  /* 渐变填充: 顶部高亮到底部阴影, 体现 "打光" 立体感 */
  var grad = '<defs>' +
    '<linearGradient id="' + gradId + band + cup + '" x1="0" x2="0" y1="0" y2="1">' +
      '<stop offset="0%" stop-color="rgba(255,255,255,0.55)"/>' +
      '<stop offset="60%" stop-color="' + fill + '"/>' +
      '<stop offset="100%" stop-color="rgba(184,122,90,0.10)"/>' +
    '</linearGradient>' +
  '</defs>';

  var cupEl = '<path d="' + cupPath + '" fill="url(#' + gradId + band + cup + ')" stroke="' + stroke + '" stroke-width="' + cupStroke + '" stroke-linejoin="round" stroke-linecap="round"/>';
  var seam = '<line x1="' + cx + '" y1="' + (cupTopY + 4) + '" x2="' + cx + '" y2="' + (cupBotY - 2) + '" stroke="' + stroke + '" stroke-width="0.6" stroke-dasharray="1.5,1.5" opacity="0.45"/>';
  var gore = '<path d="M ' + (cx - 5) + ' ' + (cupTopY - 1) + ' L ' + cx + ' ' + (cupTopY - 4) + ' L ' + (cx + 5) + ' ' + (cupTopY - 1) + '" fill="none" stroke="' + stroke + '" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>';
  var strapL = '<path d="M ' + (cx - 3) + ' ' + (cupTopY + 2) + ' Q ' + (cx - 14) + ' ' + (cupTopY - 14) + ' ' + (cx - 8) + ' ' + (cupTopY - 22) + '" fill="none" stroke="' + strap + '" stroke-width="0.8" stroke-linecap="round" opacity="0.55"/>';
  var strapR = '<path d="M ' + (cx + 3) + ' ' + (cupTopY + 2) + ' Q ' + (cx + 14) + ' ' + (cupTopY - 14) + ' ' + (cx + 8) + ' ' + (cupTopY - 22) + '" fill="none" stroke="' + strap + '" stroke-width="0.8" stroke-linecap="round" opacity="0.55"/>';
  var highlight = '<ellipse cx="' + cx + '" cy="' + (cupTopY + 10) + '" rx="' + (bandHalfW * 0.4) + '" ry="3" fill="' + hi + '" opacity="0.75"/>';
  var bandEl = '<rect x="' + (left - 1) + '" y="' + bandTopY + '" width="' + (bandHalfW * 2 + 2) + '" height="' + (bandBotY - bandTopY) + '" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>';
  var hooks = '<line x1="' + left + '" y1="' + (bandTopY + 2) + '" x2="' + (left - 3) + '" y2="' + (bandBotY - 1) + '" stroke="' + stroke + '" stroke-width="0.7" stroke-linecap="round" opacity="0.55"/>' +
              '<line x1="' + right + '" y1="' + (bandTopY + 2) + '" x2="' + (right + 3) + '" y2="' + (bandBotY - 1) + '" stroke="' + stroke + '" stroke-width="0.7" stroke-linecap="round" opacity="0.55"/>';

  /* "you" 顶部装饰指针: 精致的小三角 + 圆点, 提示 "这是你的尺码"
     Task 3: 加 <animateTransform> 旋转 360° 一次性 (1.2s) */
  var pointer = '';
  if (role === 'you'){
    var spin = withSpin
      ? '<animateTransform attributeName="transform" type="rotate" from="0 ' + cx + ' 0" to="360 ' + cx + ' 0" dur="1.2s" fill="freeze"/>'
      : '';
    pointer =
      '<g class="bc-bra-pointer" aria-hidden="true">' +
        '<circle cx="' + cx + '" cy="2" r="1.5" fill="#b87a5a">' +
          '<animate attributeName="r" values="1.5;2.2;1.5" dur="1.6s" repeatCount="indefinite"/>' +
        '</circle>' +
        '<path d="M ' + (cx - 3) + ' 4 L ' + cx + ' 9 L ' + (cx + 3) + ' 4 Z" fill="#b87a5a">' + spin + '</path>' +
        '<line x1="' + cx + '" y1="9" x2="' + cx + '" y2="' + (cupTopY - 6) + '" stroke="#b87a5a" stroke-width="0.6" stroke-dasharray="1.2,1.5" opacity="0.55"/>' +
      '</g>';
  }

  return '<svg viewBox="0 0 100 110" class="bc-bra-svg" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    grad + pointer + cupEl + highlight + seam + gore + strapL + strapR + bandEl + hooks +
  '</svg>';
}

/* 向后兼容: renderSisterComparator 仍调用 makeStainlessCupSvg, 重定向到新函数 */
function makeStainlessCupSvg(band, cup, role, volMl){
  return makeBraLineSvg(band, cup, role);
}

/* ──────────────────────────────────────────────────────────
   空状态 (empty state) 由 HTML 中的 7 张静态文字预览卡提供 (无 SVG)。
   active state 由 renderSisterComparator() 渲染, 调用 BC.getSisterSizes()。
   BC.getSisterSizes 的算法:
     - 用户尺码为中心 (primary=true)
     - 上下扩展各 3 个 sister: band±N, cup∓N
     - 共 7 张, 按 band 从小到大排序
   ────────────────────────────────────────────────────────── */

/* previewSisterDemo — 保留函数但默认 noop
   按钮已从 HTML 移除(用户希望没计算时不显示 preview 区域)
   保留函数以便测试或未来回退 */
function previewSisterDemo(){
  /* noop: 按钮已移除. 保留函数以备未来扩展. */
  if (typeof console !== 'undefined' && console.log){
    console.log('[bc-main] previewSisterDemo: noop (button removed)');
  }
}

function resetSisterComparator(){
  /* 重置回 empty 状态 — 不保存任何数据
     注意: 只能清空子元素(sistersEl / summaryEl)的内容, 不能清空 activeEl 自身,
     否则 #bc-compass-sisters 和 #bc-compass-summary 这两个容器会一起被销毁,
     后续 renderSisterComparator() 就无法再找到它们了。 */
  try {
    var emptyEl = document.getElementById('bc-history-empty');
    var activeEl = document.getElementById('bc-history-list');
    if (emptyEl){
      emptyEl.classList.remove('bc-compass-hidden');
      emptyEl.removeAttribute('hidden');
      emptyEl.style.display = '';
    }
    if (activeEl){
      activeEl.classList.add('bc-compass-hidden');
      activeEl.setAttribute('hidden', '');
      activeEl.style.display = '';
    }
    /* 隐藏 #bc-compass-instrument(并清空它的子内容, 保留容器本身) */
    var instrumentEl = document.getElementById('bc-compass-instrument');
    if (instrumentEl){
      instrumentEl.classList.add('bc-compass-hidden');
      instrumentEl.setAttribute('hidden', '');
      instrumentEl.style.display = '';
    }
    /* 仅清空容器内的子元素, 保留 #bc-compass-sisters / #bc-compass-summary 容器本身 */
    var sistersEl = document.getElementById('bc-compass-sisters');
    var summaryEl = document.getElementById('bc-compass-summary');
    if (sistersEl) sistersEl.innerHTML = '';
    if (summaryEl) summaryEl.innerHTML = '—';
    /* Task 5: 清空换算条 + 对比卡 */
    var ribbon = document.getElementById('bc-compass-conversion');
    if (ribbon) ribbon.innerHTML = '';
    var compare = document.getElementById('bc-compass-compare');
    if (compare){
      compare.classList.add('bc-compass-hidden');
      compare.removeAttribute('data-active');
      compare.innerHTML = '';
    }
    /* 同步重置: 用户原始尺码记录 + 对比选择 + hover debounce */
    _userOriginalSize = null;
    _compareSelection = [];
    _hoverFired = {};
  } catch (err){
    console.error('[bc-main] resetSisterComparator error:', err);
  }
}

function renderBrandResult(container, adjusted, original){
  if (!container) return;
  if (adjusted.brand && adjusted.brand.name === 'Standard (most brands)'){container.innerHTML = '';return;}
  function row(label, adj, orig){
    var changed = adj !== orig;
    return '<div class="bc-brand-row">' +
      '<span class="bc-brand-label">' + label + '</span>' +
      '<span class="bc-brand-value' + (changed ? ' bc-brand-changed' : '') + '">' + adj + '</span>' +
      (changed ? '<span class="bc-brand-original">(was ' + orig + ')</span>' : '') +
      '</div>';
  }
  /* 衍生数据 — cut/bandTightness/品牌哈希参与计算后的量化结果 */
  var adjExplain = (function(){
    var a = adjusted.adjustments;
    var bits = [];
    if (a.bandOffset !== 0) bits.push((a.bandOffset > 0 ? '+' : '') + a.bandOffset + ' band');
    if (a.cupOffset  !== 0) bits.push((a.cupOffset  > 0 ? '+' : '') + a.cupOffset  + ' cup');
    return bits.length ? '(' + bits.join(', ') + ')' : '(no size change)';
  })();
  var html = '<div class="bc-brand-result">';
  html += '<h4 class="bc-brand-title">Suggested size for ' + adjusted.brand.name + ' ' + adjExplain + '</h4>';
  html += '<div class="bc-brand-sizes">';
  html += row('US', adjusted.us, original.us);
  html += row('UK', adjusted.uk, original.uk);
  html += row('EU', adjusted.eu, original.eu);
  html += row('FR', adjusted.fr, original.fr);
  html += row('AU', adjusted.au, original.au);
  html += '</div>';
  html += '<p class="bc-brand-note">' + adjusted.brand.note + '</p>';
  if (adjusted.brand.sisterSizeAdvice) {
    html += '<p class="bc-brand-note"><strong>Fitting-room tip:</strong> ' + adjusted.brand.sisterSizeAdvice + '</p>';
  }
  if (adjusted.brand.guideUrl) {
    html += '<p class="bc-brand-note"><a href="' + adjusted.brand.guideUrl + '" style="color:#8f4a53;font-weight:600;text-decoration:underline;text-underline-offset:3px">Open dedicated ' + adjusted.brand.name + ' calculator &amp; live community fit verdict &rarr;</a></p>';
  }
  html += '</div>';
  container.innerHTML = html;
}

/* ──────────────────────────────────────────────────────────
   主计算函数 — 总是有效
   ────────────────────────────────────────────────────────── */
function runCalculation(form){
  if (!form) return;
  setLoading(form, true);
  setStatus('loading', 'Calculating your size');
  setTimeout(function(){
    try {
      var data = readForm(form);
      if (!data){
        if (window.showToast) window.showToast('Form inputs not found.', 'error');
        throw new Error('Form inputs not found.');
      }
      if (isNaN(data.ub) || isNaN(data.bust)){
        if (window.showToast) window.showToast('Please enter valid measurements.','error');
        return;
      }
      var uk = unitKey(data.unit);
      var v1 = BC.validateMeasurement(data.ub, 'underbust', uk);
      var v2 = BC.validateMeasurement(data.bust, 'bust', uk);
      if (!v1.valid || !v2.valid){
        if (window.showToast) window.showToast(v1.valid ? v2.message : v1.message, 'error');
        return;
      }
      var ubIn = BC.convertToInches(data.ub, uk);
      var bIn = BC.convertToInches(data.bust, uk);
      var vp = BC.validatePair(ubIn, bIn);
      if (!vp.valid){
        if (window.showToast) window.showToast(vp.message + ' ' + (vp.suggestion || ''), 'error');
        return;
      }
      var result = BC.calculateBraSize(ubIn, bIn);
      /* 优雅状态 — 不暴露技术细节, 仅显示 "Ready" 标签 */
      setStatus('success', 'Your size is ready');
      /* Celebration — always show */
      var resultEl = getResultEl(form);
      if (resultEl){
        resultEl.hidden = false;
        resultEl.removeAttribute('hidden');
        resultEl.classList.remove('hidden');
        resultEl.style.display = 'block';
        fillAll(form, result);
        updateFitDiagram(resultEl, result, ubIn, bIn, uk);
        ensureCelebrate(form, resultEl);
      }
      var cel = resultEl && resultEl.querySelector('.bc-celebrate');
      if (cel){
        cel.hidden = false;
        cel.classList.add('bc-celebrate-show');
        var sIcon = cel.querySelector('#size-icon');
        var sUs3 = cel.querySelector('#size-us-3');
        var sRare = cel.querySelector('#size-rare');
        var sHead = cel.querySelector('#size-headline');
        var sSub = cel.querySelector('#size-sub');
        var sTip = cel.querySelector('#size-tip');
        var sStyles = cel.querySelector('#size-styles');
        var sConf = cel.querySelector('.bc-celebrate-confetti');
        var si = SIZE_INSIGHTS[result.cupLetter] || SIZE_INSIGHTS['C'];
        var cm = buildCelebrationMessage(result.us);
        if (sIcon) sIcon.textContent = si.icon;
        if (sUs3) sUs3.textContent = result.us;
        if (sRare) sRare.textContent = 'US chart estimate';
        if (sHead) sHead.textContent = cm.headline;
        if (sSub) sSub.textContent = cm.sub;
        if (sTip) sTip.textContent = 'Fasten a new bra on the loosest hook. Check that the band stays level as you lift your arms.';
        if (sStyles){
          var h = '';
          for (var j = 0; j < si.styles.length; j++){
            var sn = si.styles[j];
            var slug = sn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            var href = '/bra-buying-guide/?size=' + encodeURIComponent(result.us) + '&style=' + slug;
            h += '<a class="bc-celebrate-style-chip" href="' + href + '" data-style="' + slug + '" data-size="' + result.us + '">' + sn + '</a>';
          }
          sStyles.innerHTML = h;
        }
        /* 8 region sizes (US / UK / EU / FR / AU / NZ / India / Canada) */
        var sizes8 = [
          { l: 'US',     v: result.us,     id: 'size-us-2'     },
          { l: 'UK',     v: result.uk,     id: 'size-uk-2'     },
          { l: 'EU',     v: result.eu,     id: 'size-eu-2'     },
          { l: 'FR/BE',  v: result.fr,     id: 'size-fr-2'     },
          { l: 'AU',     v: result.au,     id: 'size-au-2'     },
          { l: 'NZ',     v: result.nz,     id: 'size-nz-2'     },
          { l: 'India',  v: result.india,  id: 'size-india-2'  },
          { l: 'Canada', v: result.canada, id: 'size-canada-2' }
        ];
        for (var r2 = 0; r2 < sizes8.length; r2++){
          var el2 = cel.querySelector('#' + sizes8[r2].id);
          if (el2) el2.textContent = sizes8[r2].v;
        }
        /* Brand-specific size card */
        var brandSel2 = getBrandSelect(form);
        var brandCard = cel.querySelector('#size-brand-card');
        var brandGrid = cel.querySelector('#size-brand-grid');
        var brandSub = cel.querySelector('#size-brand-sub');
        if (brandSel2 && brandSel2.value && brandCard && brandGrid){
          var adj2 = BC.applyBrandAdjustment(result, brandSel2.value);
          brandCard.hidden = false;
          if (brandSub) brandSub.textContent = 'Suggested adjustment from US ' + result.us + ' for ' + (adj2.brand && adj2.brand.name ? adj2.brand.name : 'your selected brand') + '. Verify against the chart for this style.';
          var gridHtml = '';
          var bAdj = [
            { l: 'US',     v: adj2.us,     o: result.us     },
            { l: 'UK',     v: adj2.uk,     o: result.uk     },
            { l: 'EU',     v: adj2.eu,     o: result.eu     },
            { l: 'FR/BE',  v: adj2.fr,     o: result.fr     },
            { l: 'AU',     v: adj2.au,     o: result.au     },
            { l: 'NZ',     v: adj2.nz,     o: result.nz     },
            { l: 'India',  v: adj2.india,  o: result.india  },
            { l: 'Canada', v: adj2.canada, o: result.canada }
          ];
          for (var k = 0; k < bAdj.length; k++){
            var changed = bAdj[k].v !== bAdj[k].o;
            gridHtml += '<div class="bc-celebrate-brand-cell">' +
              '<div class="bc-celebrate-brand-cell-name">' + bAdj[k].l + '</div>' +
              '<div class="bc-celebrate-brand-cell-value' + (changed ? ' bc-celebrate-brand-changed' : '') + '">' + bAdj[k].v + '</div>' +
              (changed ? '<div class="bc-celebrate-brand-cell-orig">(from ' + bAdj[k].o + ')</div>' : '') +
              '</div>';
          }
          brandGrid.innerHTML = gridHtml;
          var brandInfo = cel.querySelector('#size-brand-info');
          if (brandInfo && adj2.brand){
            var bi2 = adj2.brand;
            var infoHtml = '<div class="bc-celebrate-brand-info-title">' + bi2.name + '</div>';
            infoHtml += '<div class="bc-celebrate-brand-info-row"><span class="bc-celebrate-brand-info-label">Country</span><span class="bc-celebrate-brand-info-value">' + bi2.country + '</span></div>';
            infoHtml += '<div class="bc-celebrate-brand-info-row"><span class="bc-celebrate-brand-info-label">Specialty</span><span class="bc-celebrate-brand-info-value">' + bi2.specialty + '</span></div>';
            infoHtml += '<div class="bc-celebrate-brand-info-row"><span class="bc-celebrate-brand-info-label">Fit</span><span class="bc-celebrate-brand-info-value">' + bi2.fit + '</span></div>';
            infoHtml += '<div class="bc-celebrate-brand-info-row"><span class="bc-celebrate-brand-info-label">Best for</span><span class="bc-celebrate-brand-info-value">' + bi2.bestFor + '</span></div>';
            infoHtml += '<div class="bc-celebrate-brand-info-row"><span class="bc-celebrate-brand-info-label">Avoid if</span><span class="bc-celebrate-brand-info-value">' + bi2.avoid + '</span></div>';
            infoHtml += '<div class="bc-celebrate-brand-info-row"><span class="bc-celebrate-brand-info-label">Sister-size advice</span><span class="bc-celebrate-brand-info-value">' + bi2.sisterSizeAdvice + '</span></div>';
            brandInfo.innerHTML = infoHtml;
            brandInfo.hidden = false;
          }
        } else if (brandCard) {
          brandCard.hidden = true;
        }
        /* Result-driven multi-tool PV journey (size-specific deep links) */
        var nextJourney = cel.querySelector('#size-next-journey');
        if (nextJourney && result && result.bandSize && result.cupLetter) {
          var bNum = Number(result.bandSize);
          var cUp = String(result.cupLetter).toUpperCase();
          var slug72 = bNum >= 28 && bNum <= 44 && bNum % 2 === 0 && ['AA','A','B','C','D','DD','DDD','G'].indexOf(cUp) !== -1;
          var guideHref = slug72 ? ('/bra-size-guide/' + bNum + cUp.toLowerCase() + '/') : (cUp === 'H' ? '/bra-size-guide/h-cup/' : '/bra-size-guide/');
          var guideLabel = slug72 ? ('Explore ' + result.us + ' Fit Guide') : (cUp === 'H' ? 'Explore H Cup Fit Guide' : 'Browse All 72 Size Guides');
          var hashOk = bNum >= 28 && bNum <= 44 && bNum % 2 === 0 && ['AA','A','B','C','D','DD','DDD','G','H','I','J','K','L'].indexOf(cUp) !== -1;
          var sizeHash = hashOk ? ('#' + bNum + cUp) : '';
          var cupSeqSS = ['AA','A','B','C','D','DD','DDD','G','H','I','J','K','L'];
          var calcCupIdx = cupSeqSS.indexOf(cUp);
          var usualOpts = ['32A','32B','32C','32D','34A','34B','34C','34D','34DD','36A','36B','36C','36D','36DD','38B','38C','38D','38DD','40C','40D','40DD','42D'];
          var optHtml = usualOpts.map(function (sz) { return '<option value="' + sz + '"' + (sz === '34B' ? ' selected' : '') + '>' + sz + '</option>'; }).join('');
          nextJourney.innerHTML =
            '<div class="bc-next-journey-head">Continue with your ' + result.us + ' result</div>' +
            '<div class="bc-next-journey-grid">' +
              '<a class="bc-next-card" href="#home-shape-quiz"><strong>30-Sec Shape &amp; Personality Quiz&nbsp;&rarr;</strong><span>Unlock your archetype card &amp; ideal neckline cut</span></a>' +
              '<a class="bc-next-card" href="#home-bra-matcher"><strong>Matched Bras for ' + result.us + '&nbsp;&rarr;</strong><span>Curated everyday, fuller-bust &amp; couture cuts</span></a>' +
              '<a class="bc-next-card" href="' + guideHref + '"><strong>' + guideLabel + '&nbsp;&rarr;</strong><span>Measurements, UK/EU labels &amp; best cuts</span></a>' +
              '<a class="bc-next-card" href="/tools/bra-size-visualizer/' + (hashOk ? ('#a=' + bNum + cUp) : '') + '"><strong>1:1 Visual Size Comparator&nbsp;&rarr;</strong><span>See ' + result.us + ' silhouette &amp; cc volume side-by-side</span></a>' +
              '<a class="bc-next-card" href="/tools/breast-weight-calculator/"><strong>Breast Weight &amp; Equivalents&nbsp;&rarr;</strong><span>Estimate lbs/kg &amp; everyday carry meme card</span></a>' +
              '<a class="bc-next-card" href="/tools/bra-size-iq-challenge/"><strong>6-Question Bra Size IQ Quiz&nbsp;&rarr;</strong><span>Challenge your partner or besties (zero privacy shared)</span></a>' +
            '</div>' +
            '<div class="bc-sticker-shock" style="margin-top:14px;padding:14px 16px;border:1px solid #e6d6c8;border-radius:14px;background:#fffaf5">' +
              '<p style="margin:0 0 6px;font-size:.74rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8f4a53">100% ANONYMOUS STICKER SHOCK CARD · ZERO SIZES SHOWN</p>' +
              '<p style="margin:0 0 10px;font-size:.86rem;line-height:1.5;color:#4f3c35">Surprised by your result? Compare against what you usually wear to generate a private 9:16 Story card—<strong>neither bra size is ever printed on the card.</strong></p>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
                '<label for="bcUsualSize" style="font-size:.82rem;font-weight:700;color:#32241e">Usual tag:</label>' +
                '<select id="bcUsualSize" aria-label="Bra size you usually wear" style="min-height:42px;padding:6px 10px;border:1px solid #cbb6a6;border-radius:10px;background:#fff;color:#32241e;font-size:16px">' + optHtml + '</select>' +
                '<button type="button" id="bcStickerShockBtn" style="min-height:42px;padding:8px 16px;border-radius:999px;border:none;background:#8f4a53;color:#fff;font-size:.84rem;font-weight:700;cursor:pointer">Share Anonymous 9:16 Card</button>' +
              '</div>' +
            '</div>';
          nextJourney.hidden = false;
          var ssBtn = nextJourney.querySelector('#bcStickerShockBtn');
          var ssSel = nextJourney.querySelector('#bcUsualSize');
          if (ssBtn && ssSel) {
            ssBtn.addEventListener('click', function () {
              var mU = String(ssSel.value || '34B').match(/^(\d{2})([A-Z]+)$/);
              var uBand = mU ? Number(mU[1]) : 34;
              var uCupIdx = mU ? cupSeqSS.indexOf(mU[2]) : 2;
              var bandSteps = Math.round((bNum - uBand) / 2);
              var cupDiff = (calcCupIdx >= 0 && uCupIdx >= 0) ? (calcCupIdx - uCupIdx) : 0;
              var absBand = Math.abs(bandSteps);
              var absCup = Math.abs(cupDiff);
              var headline = 'My True Fit Check Is In!';
              if (absCup >= 2 && bandSteps < 0) headline = 'Down ' + absBand + ' Band, Up ' + absCup + ' Cup Steps!';
              else if (absCup >= 2) headline = 'Off By ' + absCup + ' Cup Steps My Whole Life!';
              else if (absBand >= 1 || absCup >= 1) headline = 'Closer Than I Thought — ' + (absCup ? absCup + ' Cup Shift!' : absBand + ' Band Shift!');
              else headline = 'Verified: Already Wearing My Exact Fit!';
              var bandDesc = bandSteps === 0 ? 'Same Band Size' : (bandSteps < 0 ? ('Down ' + absBand + ' Band Size' + (absBand > 1 ? 's' : '')) : ('Up ' + absBand + ' Band Size' + (absBand > 1 ? 's' : '')));
              var cupDesc = cupDiff === 0 ? 'Same Cup Letter' : (cupDiff > 0 ? ('Up ' + absCup + ' Cup Step' + (absCup > 1 ? 's' : '')) : ('Down ' + absCup + ' Cup Step' + (absCup > 1 ? 's' : '')));
              function fireCard() {
                if (!window.BCAtelierReceipt) return;
                window.BCAtelierReceipt.shareReceipt({
                  heading: 'STICKER SHOCK CARD',
                  badgeLabel: 'ANONYMOUS BRA FIT REVEAL',
                  headline: headline,
                  items: [
                    { label: 'Band Adjustment', value: bandDesc },
                    { label: 'Cup Progression', value: cupDesc },
                    { label: 'Actual Sizes Shown', value: 'Hidden (100% Private)' },
                    { label: 'Global Fact', value: '80% Wear the Wrong Size' }
                  ],
                  note: 'Real bra sizing starts with snug ribcage support—not guesswork. Search "Bra Size Calculator" on breastcalculator.com to check yours!',
                  filename: 'anonymous-sticker-shock-9x16.png',
                  shareTitle: headline + ' — Breast Calculator',
                  shareText: headline + ' (Zero sizes shown!) Check if you have been wearing the wrong bra size too:'
                }, ssBtn);
              }
              if (window.BCAtelierReceipt) { fireCard(); }
              else {
                var sc = document.createElement('script');
                sc.src = '/assets/atelier-receipt.js';
                sc.onload = fireCard;
                document.body.appendChild(sc);
              }
            });
          }
        }
        if (sConf) fireConfetti(sConf);
      }
      /* Sisters — legacy */
      var sisterEl = getSisterContainer(form);
      if (sisterEl) renderSisterSizes(sisterEl, result.bandSize, result.cupLetter);
      /* Sister Size Comparator */
      renderSisterComparator(result);
      /* Brand */
      var brandSel = getBrandSelect(form);
      var brandResultEl = getBrandResult(form);
      if (brandSel && brandResultEl && brandSel.value){
        var adj = BC.applyBrandAdjustment(result, brandSel.value);
        renderBrandResult(brandResultEl, adj, result);
      } else if (brandResultEl){
        brandResultEl.innerHTML = '';
      }
      /* Scroll to result */
      if (resultEl){
        try{resultEl.scrollIntoView({behavior:'smooth', block:'start'});}catch(e){}
      }
      /* Flash + toast */
      flashSuccess(form);
      if (window.showToast) window.showToast('Calculation complete!', 'success');
      /* 暴露给其他脚本 */
      form.__lastResult = result;
      try {
        document.dispatchEvent(new CustomEvent('bc:size-calculated', { detail: result }));
      } catch (e) {}
    } catch (err) {
      console.error('[bc-main] calculation error:', err);
      if (window.showToast) window.showToast('Calculation failed: ' + err.message, 'error');
    } finally {
      setLoading(form, false);
    }
  }, 80);
}

/* 表单 submit 委托 */
function handleFormSubmit(form, e){
  e.preventDefault();
  e.stopPropagation();
  e.stopImmediatePropagation();
  runCalculation(form);
  return false;
}

/* 文档级委托 — 总是有效 */
function wireAll(){
  /* 找所有 .calc-form 表单 */
  var forms = [];
  var f1 = document.getElementById('size-form');
  if (f1 && f1.tagName === 'FORM') forms.push(f1);
  var allCalcForms = document.querySelectorAll('form.calc-form, .calc-form form, form#size-form');
  for (var i = 0; i < allCalcForms.length; i++){
    if (allCalcForms[i] && forms.indexOf(allCalcForms[i]) === -1) forms.push(allCalcForms[i]);
  }
  forms.forEach(function(form){
    if (form.dataset.bcMainWired === '1') return;
    form.dataset.bcMainWired = '1';
    /* Layer 1: capture-phase submit handler */
    form.addEventListener('submit', function(e){
      handleFormSubmit(form, e);
    }, true);
    /* Layer 2: 直接给 submit 按钮加 click — 不管 submit 事件如何混乱,只要点按钮就响应 */
    var submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('button.btn-primary') || document.getElementById('calc-submit-btn');
    if (submitBtn && submitBtn.dataset.bcMainClick !== '1'){
      submitBtn.dataset.bcMainClick = '1';
      submitBtn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        runCalculation(form);
      }, true);
    }
    /* Layer 3: 表单 Enter 键 */
    form.addEventListener('keydown', function(e){
      if (e.key === 'Enter' && e.target.tagName === 'INPUT'){
        e.preventDefault();
        runCalculation(form);
      }
    }, true);
    /* Unit 切换 */
    wireUnitSwitch();
  });
  /* Celebration 按钮点击委托 — Print / Share / Reset (no save, no storage) */
  document.addEventListener('click', function(e){
    var btn = e.target.closest('[data-bc-action]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var act = btn.dataset.bcAction;
    var BCA = window.BCActions;
    if (act === 'print' && BCA){
      BCA.printResult();
    } else if (act === 'share' && BCA){
      BCA.shareResult();
    } else if (act === 'reset' && BCA){
      BCA.resetForm();
      /* 重置时也清空 Sister Size Comparator 回到 empty 状态 */
      resetSisterComparator();
    }
  }, true);
  /* 站内 #size-save 按钮已废弃 — 改名为 "View brand guide" */
  var saveBtn = document.getElementById('size-save');
  if (saveBtn && saveBtn.dataset.bcMainSave !== '1'){
    saveBtn.dataset.bcMainSave = '1';
    saveBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      var BCA = window.BCActions;
      if (BCA) BCA.printResult();
    }, true);
  }
  /* 填充 brand 下拉(全部 35 品牌按 region 分组) */
  populateBrandSelect();
  /* 渲染 Quick Fill 快捷填充(美国女性最常见尺码) */
  for (var qfi = 0; qfi < forms.length; qfi++){
    renderQuickFill(forms[qfi]);
  }
  /* 初始化 Sister Size Comparator — empty 状态直接由 HTML 提供 7 张静态文字预览卡 */
  resetSisterComparator();
  /* 切换 Unit 时, 同步 placeholder / min / max / hints — 防止用户在 cm 单位下看到 inch 占位符 */
  wireUnitSwitch();
  /* 暴露给外部 */
  window.__bcMain = { runCalculation: runCalculation, wireAll: wireAll, setStatus: setStatus, renderSisterComparator: renderSisterComparator, resetSisterComparator: resetSisterComparator, setUnit: setUnit, previewSisterDemo: previewSisterDemo };
  /* 不显示任何后端状态 — 后台静默就绪 */
  console.log('[bc-main] ready');
}

/* ──────────────────────────────────────────────────────────
   Unit 切换 — 同步表单 placeholder/min/max 和 field hint
   - inches: underbust 20-90, bust 22-110, placeholder "e.g. 32" / "e.g. 36"
   - cm:     underbust 50-230, bust 56-280, placeholder "e.g. 81" / "e.g. 91"
   - 选择 cm 时, 所有数值按真实公制范围校验, 转换系数 1/2.54
   ────────────────────────────────────────────────────────── */
var UNIT_PROFILES = {
  inches: {
    ub: { placeholder: '32', min: 20, max: 90, step: 0.1 },
    bust: { placeholder: '36', min: 22, max: 110, step: 0.1 }
  },
  cm: {
    ub: { placeholder: '81', min: 50, max: 230, step: 0.1 },
    bust: { placeholder: '91', min: 56, max: 280, step: 0.1 }
  }
};

/* 上一次生效的单位,用于在 setUnit() 中判断是否需要换算输入框数值 */
var _lastUnit = null;

function setUnit(unit){
  var profile = UNIT_PROFILES[unit] || UNIT_PROFILES.inches;
  /* 单位换算: 仅在旧单位已知 + 旧单位 ≠ 新单位 + 输入框有合法数值 时执行 */
  if (_lastUnit && _lastUnit !== unit){
    convertInputValues(_lastUnit, unit);
  }
  _lastUnit = unit;

  var ub = document.getElementById('underbust');
  var b  = document.getElementById('bust');
  if (ub){
    ub.placeholder = profile.ub.placeholder;
    ub.min = profile.ub.min;
    ub.max = profile.ub.max;
    ub.step = profile.ub.step;
  }
  if (b){
    b.placeholder = profile.bust.placeholder;
    b.min = profile.bust.min;
    b.max = profile.bust.max;
    b.step = profile.bust.step;
  }
  /* 在 field-hint 里给当前单位的范围加亮标记 */
  var hints = document.querySelectorAll('.calc-field .field-hint');
  hints.forEach(function(hint){
    var text = hint.textContent || '';
    if (unit === 'cm'){
      /* 高亮 cm 范围: 50–230 cm / 56–280 cm */
      text = text.replace(/(\d+[\u2013\u2014\-]\d+\s*)(?:\u2033|in|inches?)/gi, function(m, range){
        return '<span style="opacity:0.4">' + m + '</span>';
      });
      text = text.replace(/(\d+[\u2013\u2014\-]\d+\s*)(cm|centimeters?)/gi, function(m, range){
        return '<span style="color:#8b4a3a;font-weight:600">' + m + '</span>';
      });
    } else {
      /* 高亮 inch 范围 */
      text = text.replace(/(\d+[\u2013\u2014\-]\d+\s*)(?:\u2033|in|inches?)/gi, function(m, range){
        return '<span style="color:#8b4a3a;font-weight:600">' + m + '</span>';
      });
      text = text.replace(/(\d+[\u2013\u2014\-]\d+\s*)(cm|centimeters?)/gi, function(m, range){
        return '<span style="opacity:0.4">' + m + '</span>';
      });
    }
    hint.innerHTML = text;
  });
}

/* 单位切换时的输入框数值自动换算
   - 从 inches → cm: × 2.54, 保留 1 位小数
   - 从 cm → inches: × (1/2.54), 保留 1 位小数
   - 空白 / NaN / mm 兜底跳过 */
function convertInputValues(fromUnit, toUnit){
  if (fromUnit === toUnit) return;
  var factor;
  if (fromUnit === 'inches' && toUnit === 'cm') factor = 2.54;
  else if (fromUnit === 'cm' && toUnit === 'inches') factor = 1 / 2.54;
  else return; /* 暂不支持 mm */

  ['underbust', 'bust'].forEach(function(id){
    var el = document.getElementById(id);
    if (!el) return;
    var raw = parseFloat(el.value);
    if (isNaN(raw) || raw <= 0) return; /* 空白或非法 — 不动 */
    var converted = raw * factor;
    /* 保留 1 位小数, 但 cm 一般不带 .0, 简化展示 */
    var rounded = Math.round(converted * 10) / 10;
    /* 去除无意义的尾随 .0, 保持输入框视觉简洁 */
    var display = (Math.round(rounded) === rounded) ? String(Math.round(rounded)) : String(rounded);
    el.value = display;
  });
}

function wireUnitSwitch(){
  var sel = document.getElementById('unit');
  if (!sel || sel.dataset.bcUnitWired === '1') return;
  sel.dataset.bcUnitWired = '1';

  // Auto-inject gliding switch inside .calc-header when page lacks an inline header switch (e.g., /bra-size-calculator/)
  var existingSwitch = document.querySelector('[data-unit-switch]');
  if (!existingSwitch) {
    var header = document.querySelector('.bra-calculator .calc-header');
    if (header) {
      var sw = document.createElement('div');
      sw.className = 'bc-unit-switch';
      sw.setAttribute('data-unit-switch', '');
      sw.setAttribute('data-unit', sel.value || 'inches');
      sw.setAttribute('role', 'group');
      sw.setAttribute('aria-label', 'Measurement unit');
      var thumb = document.createElement('span');
      thumb.className = 'bc-unit-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      sw.appendChild(thumb);
      [['inches', 'in', 'Inches'], ['cm', 'cm', 'Centimeters']].forEach(function(pair){
        var b = document.createElement('button');
        b.type = 'button';
        b.dataset.unitValue = pair[0];
        b.textContent = pair[1];
        b.setAttribute('aria-label', pair[2]);
        b.setAttribute('aria-pressed', String((sel.value || 'inches') === pair[0]));
        sw.appendChild(b);
      });
      header.appendChild(sw);
      // Visually hide the native select wrapper on pages that now show the gliding header switch
      var fieldWrap = sel.closest('.calc-field');
      if (fieldWrap) {
        fieldWrap.classList.add('sr-only');
        fieldWrap.setAttribute('aria-hidden', 'true');
        sel.tabIndex = -1;
      }
    }
  }

  function syncUnitSwitches(unit){
    var u = unit === 'cm' ? 'cm' : 'inches';
    document.querySelectorAll('[data-unit-switch]').forEach(function(sw){
      sw.setAttribute('data-unit', u);
      sw.querySelectorAll('button[data-unit-value]').forEach(function(btn){
        btn.setAttribute('aria-pressed', String(btn.dataset.unitValue === u));
      });
    });
  }

  document.querySelectorAll('[data-unit-switch] button[data-unit-value]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var next = btn.dataset.unitValue;
      if (sel.value === next) return;
      sel.value = next;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });

  /* 初始同步一次 */
  var initUnit = sel.value || 'inches';
  setUnit(initUnit);
  syncUnitSwitches(initUnit);
  sel.addEventListener('change', function(){
    setUnit(sel.value);
    syncUnitSwitches(sel.value);
  });
}

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', wireAll);
} else {
  wireAll();
}
/* 多次重试,确保所有脚本加载完毕后才 wire */
setTimeout(wireAll, 800);
})();
