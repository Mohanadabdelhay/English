/* © Mohanad Abdelhay — هذا العمل من صنع مهند عبدالحي — the site saved on the phone */
(function () {
  var K = document.currentScript.dataset.k;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  /* ---- offline copy ---- */
  (function () {
    var ap = $('#apx'), ob = $('#offb'), UA = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), inapp = /FBAN|FBAV|Instagram|Messenger|Line\//.test(UA);
    var can = 'serviceWorker' in navigator && window.caches && /(\.github\.io|^localhost|^127\.0\.0\.1)$/.test(location.hostname), app = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    if (ap) { var sg = function (p) { $$('#aseg button').forEach(function (b) { b.classList.toggle('on', b.dataset.p === p); }); $('#stA').hidden = p !== 'a'; $('#stI').hidden = p !== 'i'; }; $$('#aseg button').forEach(function (b) { b.addEventListener('click', function () { sg(b.dataset.p); }); }); if (ios) sg('i'); }
    var note = function (t) { var n = $('#apn'); if (n) { n.hidden = false; n.textContent = t; } };
    if (!can) { if (ap) { $('#apb').hidden = true; note(inapp ? 'افتح اللينك من Chrome أو Safari عشان تقدر تنزّله. من التلات نقط: Open in browser.' : 'التنزيل بيشتغل من لينك الموقع على github.io، ومن متصفح Chrome أو Safari.'); } if (ob && inapp) ob.hidden = false; return; }
    navigator.serviceWorker.register('sw.js').catch(function () {});
    var have = load(K + '-off', null), ask = null, busy = false;
    var show = function () { var on = !!have; if (ob) { ob.hidden = app && on; ob.classList.toggle('on', on); if (on) { $('b', ob).textContent = 'جاهز'; $('small', ob).textContent = 'من غير نت'; } }
      if (ap) { ap.classList.toggle('on', on); $('#apt').textContent = on ? 'جاهز من غير نت' : 'الموقع كله على موبايلك'; if (on) $('#aps').textContent = app ? 'اقفل النت وجرّب. كل حاجة هتفتح.' : 'الموقع محفوظ. فاضل تضيف الأيقونة عشان توصله بسرعة.'; var b = $('#apb'); b.hidden = on && (app || !ask); b.textContent = on ? 'ضيف الأيقونة (Install)' : 'نزّل الموقع'; if (on && !app && !ask) note(ios ? 'من زرار المشاركة اختار Add to Home Screen. الخطوات تحت بالرسم.' : 'لو الأيقونة مش عندك: من التلات نقط فوق اختار Install app أو Add to Home screen.'); } };
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; show(); }); window.addEventListener('appinstalled', function () { ask = null; show(); note('الأيقونة نزلت بين تطبيقاتك.'); });
    /* fetch everything new first, then save it all, so the copy is never half old and half new */
    var pull = function (prog) {
      if (busy) return Promise.resolve(); busy = true; var root = new URL('./', location.href).href.replace(/[^/]*$/, '');
      return fetch('files.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (now) {
        var old = have || {}, need = Object.keys(now).filter(function (f) { return old[f] !== now[f][0]; }), all = need.reduce(function (a, f) { return a + now[f][1]; }, 0), got = 0, out = [], i = 0;
        var one = function () { if (i >= need.length) return Promise.resolve(); var f = need[i++]; var tr = function (n) { return fetch(root + f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.blob().then(function (b) { out.push([f, new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })]); got += now[f][1]; if (prog) prog(got / (all || 1)); }); }).catch(function (e) { if (n) return new Promise(function (k) { setTimeout(k, 900); }).then(function () { return tr(n - 1); }); throw e; }); }; return tr(2).then(one); };
        return Promise.all([one(), one(), one(), one(), one(), one()]).then(function () { return caches.open(K + '-full'); }).then(function (c) { return Promise.all(out.map(function (o) { return c.put(root + o[0], o[1]); })).then(function () { return Promise.all(Object.keys(old).filter(function (f) { return !now[f]; }).map(function (f) { return c.delete(root + f); })); }); }).then(function () { have = {}; Object.keys(now).forEach(function (f) { have[f] = now[f][0]; }); save(K + '-off', have); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); });
      }).then(function () { busy = false; show(); }, function (e) { busy = false; throw e; });
    };
    var start = function () { var g = $('#apg'), b = $('#apb'); if (g) { g.hidden = false; b.hidden = true; $('#apn').hidden = true; } var bar = function (p) { if (g) { $('u', g).style.width = Math.round(p * 100) + '%'; $('span', g).textContent = 'بينزل ' + Math.round(p * 100) + '%، ماتقفلش الصفحة'; } }; bar(0); return pull(bar).then(function () { if (g) g.hidden = true; }, function () { if (g) { g.hidden = true; b.hidden = false; } note('التنزيل وقف في النص. اتأكد من النت وجرّب تاني.'); }); };
    if (ap) $('#apb').addEventListener('click', function () { if (have && ask) { ask.prompt(); ask.userChoice.then(function () { ask = null; show(); }); } else start(); });
    show();
    /* the saved list can outlive the files (browser cleaned up): check */
    if (have) caches.open(K + '-full').then(function (c) { return c.keys(); }).then(function (k) { if (k.length < Object.keys(have).length * .9) { have = null; save(K + '-off', null); show(); } else if (navigator.onLine) setTimeout(function () { pull().catch(function () {}); }, 2500); });
    else if (app && navigator.onLine) { if (ap) start(); else if (ob) location.href = 'app.html'; }
    var pill = function () { var p = $('#nonet'); if (!navigator.onLine && have) { if (!p) { p = document.createElement('div'); p.id = 'nonet'; p.textContent = 'من غير نت، وكله شغال'; document.body.appendChild(p); setTimeout(function () { p.remove(); }, 4000); } } }; window.addEventListener('offline', pill); pill();
  })();
})();
