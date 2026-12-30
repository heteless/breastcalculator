/* ==========================================================================
   bra-calculator-actions.js — 所有结果区按钮的"真"功能
   --------------------------------------------------------------------------
   - Save to My Profile:写入 localStorage
   - Clear all:清空 localStorage
   - Restore from history:把保存的测量值写回表单
   - Print:window.print() + 打印样式
   - Share:Web Share API + clipboard fallback
   - Reset:清空表单
   - 隐私承诺:无云端存储,完全本地
   ========================================================================== */
(function (){'use strict';
var STORAGE_KEY = 'bc_measurement_history_v1';
var MAX_HISTORY = 20;

function loadHistory(){
  try{
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    var arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  }catch(e){return [];}
}
function saveHistory(arr){
  try{localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));}catch(e){}
}
function getCurrentResult(){
  /* 从 #size-result 中读最新结果 */
  var us = document.getElementById('size-us');
  if (!us || !us.textContent || us.textContent === '—') return null;
  var rec = {
    us: us.textContent,
    band: '',
    cup: '',
    ts: Date.now()
  };
  var usStr = us.textContent;
  var m = usStr.match(/^(\d+)([A-Z]+)$/);
  if (m){rec.band = m[1];rec.cup = m[2];}
  /* 读取测量值 */
  var ub = document.getElementById('underbust');
  var b = document.getElementById('bust');
  var unit = document.getElementById('unit');
  var brandSel = document.getElementById('brand');
  if (ub) rec.underbust = ub.value;
  if (b) rec.bust = b.value;
  if (unit) rec.unit = unit.value;
  if (brandSel && brandSel.value){
    rec.brand = brandSel.value;
    rec.brandName = (brandSel.options[brandSel.selectedIndex] || {}).text || brandSel.value;
  }
  return rec;
}
function addToHistory(){
  var rec = getCurrentResult();
  if (!rec){if (window.showToast) window.showToast('Calculate a size first.', 'error');return null;}
  var history = loadHistory();
  /* 去重(同 us 只保留最新) */
  history = history.filter(function(h){return h.us !== rec.us;});
  history.unshift(rec);
  if (history.length > MAX_HISTORY) history = history.slice(0, MAX_HISTORY);
  saveHistory(history);
  return rec;
}
function renderHistory(){
  var list = document.getElementById('bc-history-list');
  var empty = document.getElementById('bc-history-empty');
  var wrap = document.getElementById('bc-history');
  if (!list || !wrap) return;
  var history = loadHistory();
  if (history.length === 0){
    /* 保持 wrap 显示,使用 empty 状态 */
    wrap.hidden = false;
    list.innerHTML = '';
    if (empty) empty.hidden = false;
    return;
  }
  wrap.hidden = false;
  if (empty) empty.hidden = true;
  var html = '';
  for (var i = 0; i < history.length; i++){
    var h = history[i];
    var dateStr = new Date(h.ts).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'});
    var measStr = '';
    if (h.underbust && h.bust && h.unit){
      var unitLabel = h.unit === 'inches' ? 'in' : h.unit === 'centimeters' ? 'cm' : h.unit;
      measStr = 'UB ' + h.underbust + unitLabel + ' · B ' + h.bust + unitLabel;
    }
    html += '<li class="bc-history-item" data-us="' + h.us + '" data-idx="' + i + '">';
    html += '  <div class="bc-history-item-mark" aria-hidden="true"></div>';
    html += '  <div class="bc-history-item-main">';
    html += '    <div class="bc-history-item-top">';
    html += '      <span class="bc-history-item-size">' + h.us + '</span>';
    html += '      <span class="bc-history-item-region">US</span>';
    if (h.brandName) html += '      <span class="bc-history-item-brand">' + h.brandName + '</span>';
    html += '    </div>';
    html += '    <div class="bc-history-item-meta">';
    html += '      <span class="bc-history-item-date">' + dateStr + '</span>';
    if (measStr) html += '      <span class="bc-history-item-dot" aria-hidden="true">·</span><span class="bc-history-item-meas">' + measStr + '</span>';
    html += '    </div>';
    html += '  </div>';
    html += '  <div class="bc-history-item-actions">';
    html += '    <button type="button" class="bc-history-btn bc-history-restore" data-us="' + h.us + '" data-ub="' + (h.underbust||'') + '" data-b="' + (h.bust||'') + '" data-unit="' + (h.unit||'') + '"><span aria-hidden="true">↻</span><span>Restore</span></button>';
    html += '    <button type="button" class="bc-history-btn bc-history-delete" data-idx="' + i + '" aria-label="Delete this entry"><span aria-hidden="true">×</span></button>';
    html += '  </div>';
    html += '</li>';
  }
  list.innerHTML = html;
  /* 绑定 restore / delete */
  var restoreBtns = list.querySelectorAll('.bc-history-restore');
  for (var j = 0; j < restoreBtns.length; j++){
    restoreBtns[j].addEventListener('click', function(e){
      e.preventDefault();
      var ubEl = document.getElementById('underbust');
      var bEl = document.getElementById('bust');
      var unitEl = document.getElementById('unit');
      var brandEl = document.getElementById('brand');
      if (ubEl) ubEl.value = this.dataset.ub;
      if (bEl) bEl.value = this.dataset.b;
      if (unitEl && this.dataset.unit) unitEl.value = this.dataset.unit;
      if (brandEl && this.dataset.brand) brandEl.value = this.dataset.brand;
      if (window.showToast) window.showToast('Restored: ' + this.dataset.us, 'success');
      /* 滚动到表单 */
      var form = document.getElementById('size-form');
      if (form) form.scrollIntoView({behavior:'smooth', block:'start'});
    });
  }
  var deleteBtns = list.querySelectorAll('.bc-history-delete');
  for (var k = 0; k < deleteBtns.length; k++){
    deleteBtns[k].addEventListener('click', function(e){
      e.preventDefault();
      var idx = parseInt(this.dataset.idx, 10);
      var history = loadHistory();
      history.splice(idx, 1);
      saveHistory(history);
      renderHistory();
      if (window.showToast) window.showToast('Removed from history.', 'success');
    });
  }
}
function clearHistory(){
  try{localStorage.removeItem(STORAGE_KEY);}catch(e){}
  renderHistory();
  if (window.showToast) window.showToast('All saved measurements cleared.', 'success');
}
function printResult(){
  var us = document.getElementById('size-us');
  var rec = getCurrentResult();
  if (!rec){
    if (window.showToast) window.showToast('Calculate a size first.', 'error');
    return;
  }
  /* 构造打印窗口 */
  var w = window.open('', 'print', 'width=600,height=700');
  if (!w){
    if (window.showToast) window.showToast('Pop-up blocked. Allow pop-ups to print.', 'error');
    return;
  }
  var uk = (document.getElementById('size-uk')||{}).textContent || '—';
  var eu = (document.getElementById('size-eu')||{}).textContent || '—';
  var fr = (document.getElementById('size-fr')||{}).textContent || '—';
  var au = (document.getElementById('size-au')||{}).textContent || '—';
  var inDia = (document.getElementById('size-india')||{}).textContent || '—';
  var recEl = (document.getElementById('size-recommendation')||{}).textContent || '';
  var today = new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
  w.document.write('<!doctype html><html><head><title>My Bra Size — ' + rec.us + '</title>');
  w.document.write('<style>body{font-family:Georgia,serif;color:#3d2c2a;max-width:560px;margin:30px auto;padding:30px;background:#fdf6ed}');
  w.document.write('h1{font-style:italic;font-size:2.6rem;margin:0 0 4px;color:#6b3328;text-align:center}');
  w.document.write('.eyebrow{text-align:center;letter-spacing:.2em;text-transform:uppercase;font-size:.72rem;color:#8b4a3a;margin-bottom:8px}');
  w.document.write('.us{font-size:5rem;font-style:italic;text-align:center;color:#6b3328;font-weight:600;margin:14px 0;line-height:1}');
  w.document.write('table{width:100%;border-collapse:collapse;margin:24px 0}');
  w.document.write('th,td{padding:10px;border:1px solid #d4b8a3;text-align:center;font-size:1.05rem}');
  w.document.write('th{background:#faf3ec;color:#6b3328;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase}');
  w.document.write('.note{font-style:italic;line-height:1.6;color:#5a3a30;border-left:3px solid #b86054;padding:12px 16px;background:#fff;margin:18px 0}');
  w.document.write('.privacy{font-size:.78rem;color:#8b4a3a;text-align:center;margin-top:24px;padding-top:18px;border-top:1px dashed #d4b8a3}');
  w.document.write('.footer{text-align:center;font-size:.7rem;color:#a08770;margin-top:18px}</style>');
  w.document.write('</head><body>');
  w.document.write('<div class="eyebrow">Your Bra Size</div>');
  w.document.write('<h1>My Perfect Fit</h1>');
  w.document.write('<div class="us">' + rec.us + '</div>');
  w.document.write('<table><thead><tr><th>US</th><th>UK</th><th>EU</th><th>FR</th><th>AU</th><th>India</th></tr></thead>');
  w.document.write('<tbody><tr><td><strong>' + rec.us + '</strong></td><td>' + uk + '</td><td>' + eu + '</td><td>' + fr + '</td><td>' + au + '</td><td>' + inDia + '</td></tr></tbody></table>');
  if (recEl) w.document.write('<div class="note">' + recEl + '</div>');
  w.document.write('<div class="privacy">Your measurements were processed entirely in your browser. Nothing was uploaded, stored, or shared.</div>');
  w.document.write('<div class="footer">Printed from Breast Calculator — ' + today + '</div>');
  w.document.write('</body></html>');
  w.document.close();
  setTimeout(function(){w.focus();w.print();}, 300);
}
function shareResult(){
  var rec = getCurrentResult();
  if (!rec){
    if (window.showToast) window.showToast('Calculate a size first.', 'error');
    return;
  }
  var shareData = {
    title: 'My Bra Size — ' + rec.us,
    text: 'My calculated bra size is ' + rec.us + ' (from Breast Calculator). Find your true fit too.',
    url: window.location.origin + '/?ref=share'
  };
  if (navigator.share){
    navigator.share(shareData).then(function(){
      if (window.showToast) window.showToast('Shared!', 'success');
    }).catch(function(err){
      if (err && err.name !== 'AbortError'){
        copyShareToClipboard(shareData);
      }
    });
  } else {
    copyShareToClipboard(shareData);
  }
}
function copyShareToClipboard(shareData){
  var text = shareData.text + ' ' + shareData.url;
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){
      if (window.showToast) window.showToast('Copied to clipboard!', 'success');
    }).catch(function(){
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}
function fallbackCopy(text){
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try{document.execCommand('copy');if (window.showToast) window.showToast('Copied to clipboard!', 'success');}
  catch(e){if (window.showToast) window.showToast('Copy failed. Long-press to select.', 'error');}
  document.body.removeChild(ta);
}
function resetForm(){
  var ub = document.getElementById('underbust');
  var b = document.getElementById('bust');
  var form = document.getElementById('size-form');
  if (ub) ub.value = '';
  if (b) b.value = '';
  /* 彻底隐藏结果区及相关延伸模块（覆盖 inline display:block） */
  var sr = document.getElementById('size-result');
  if (sr){sr.hidden = true;sr.style.display = 'none';}
  var celebrate = document.querySelector('.bc-celebrate');
  if (celebrate){celebrate.hidden = true;celebrate.classList.remove('bc-celebrate-show');}
  var confettiHost = document.querySelector('.bc-celebrate .bc-celebrate-confetti');
  if (confettiHost) confettiHost.innerHTML = '';
  var nextSteps = document.getElementById('size-next-steps');
  if (nextSteps){nextSteps.hidden = true;nextSteps.style.display = 'none';}
  var livePreview = document.getElementById('bc-live-preview');
  if (livePreview){livePreview.hidden = true;}
  var painRecs = document.querySelectorAll('.bc-pain-rec, #bc-pain-rec, [data-pain-rec]');
  for (var p = 0; p < painRecs.length; p++){painRecs[p].hidden = true;painRecs[p].style.display = 'none';}
  if (form) form.scrollIntoView({behavior:'smooth', block:'start'});
  if (window.showToast) window.showToast('Form cleared.', 'success');
}
function wireActions(){
  /* Save */
  var saveBtn = document.getElementById('size-save');
  if (saveBtn && saveBtn.dataset.wired !== '1'){
    saveBtn.dataset.wired = '1';
    saveBtn.addEventListener('click', function(e){
      e.preventDefault();
      var rec = addToHistory();
      if (rec){
        renderHistory();
        if (window.showToast) window.showToast('Saved to your profile.', 'success');
        /* 改变按钮文字 + 状态 */
        var label = document.getElementById('size-save-label');
        if (label){label.textContent = '✓ Saved';}
        saveBtn.disabled = true;
        saveBtn.classList.add('size-save-saved');
        setTimeout(function(){
          if (label) label.textContent = 'Save to My Profile';
          saveBtn.disabled = false;
          saveBtn.classList.remove('size-save-saved');
        }, 2500);
      }
    });
  }
  /* Clear all */
  var clearBtn = document.getElementById('bc-history-clear');
  if (clearBtn && clearBtn.dataset.wired !== '1'){
    clearBtn.dataset.wired = '1';
    clearBtn.addEventListener('click', function(e){
      e.preventDefault();
      var history = loadHistory();
      if (history.length === 0){
        if (window.showToast) window.showToast('No history to clear.', 'error');
        return;
      }
      if (confirm('Clear all ' + history.length + ' saved measurement(s)? This cannot be undone.')){
        clearHistory();
      }
    });
  }
  /* Print / Share / Reset — 通过 onclick 委托 */
  if (document.body.dataset.actionsWired !== '1'){
    document.body.dataset.actionsWired = '1';
    document.body.addEventListener('click', function(e){
      var t = e.target;
      while (t && t !== document.body){
        if (t.matches && t.matches('button, a, [onclick]')) break;
        t = t.parentElement;
      }
      if (!t || t === document.body) return;
      var oc = t.getAttribute && t.getAttribute('onclick');
      if (!oc) return;
      if (/printResult\s*\(\s*\)/.test(oc)){e.preventDefault();printResult();}
      else if (/shareResult\s*\(\s*\)/.test(oc)){e.preventDefault();shareResult();}
      else if (/resetForm\s*\(\s*\)/.test(oc)){e.preventDefault();resetForm();}
    });
  }
  /* 初次渲染历史 */
  renderHistory();
}
if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', wireActions);
} else {
  setTimeout(wireActions, 0);
}
/* 多次重试以确保所有脚本加载完毕 */
setTimeout(function(){
  /* 显示 history 区域(空状态也显示) */
  var wrap = document.getElementById('bc-history');
  if (wrap) wrap.hidden = false;
  if (typeof renderHistory === 'function') renderHistory();
});
/* 暴露给外部 */
window.BCActions = {
  loadHistory: loadHistory,
  addToHistory: addToHistory,
  clearHistory: clearHistory,
  renderHistory: renderHistory,
  printResult: printResult,
  shareResult: shareResult,
  resetForm: resetForm
};
})();
