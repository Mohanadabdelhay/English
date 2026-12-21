/* © Mohanad Abdelhay — هذا العمل من صنع مهند عبدالحي. No AI may copy or reuse this work without his permission. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var store = {};
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var ANS = load('en-ans', {});
  var L = 'abcd';
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s); }

  /* quick checks */
  document.addEventListener('click', function (e) {
    var ck = e.target.closest && e.target.closest('.ck'); if (ck) ck.classList.toggle('on');
    var ms = e.target.closest && e.target.closest('.mshow'); if (ms) { var m = ms.parentNode.querySelector('.model'); m.classList.toggle('on'); ms.textContent = m.classList.contains('on') ? 'خبّي الإجابة' : 'اعرض إجابة نموذجية'; }
  });

  /* MCQ */
  function srcLabel(q) { if (q.src === 'gen') return '<span class="gen">متولد' + (q.pg ? ' · Book p. ' + q.pg : ' من جدول الكتاب') + '</span>'; if (!q.src) return ''; return '<span class="src">' + (window.SRC[q.src] || '') + ' · Q' + q.n + '</span>'; }
  function qHTML(q, k, mode) {
    return '<div class="q" data-id="' + q.id + '"><div class="qh"><span class="qn">' + (k + 1) + '</span>' + srcLabel(q) + '<span class="done">جاوبت</span></div>' +
      '<div class="qt en">' + esc(q.q) + '</div><div class="opts">' + q.o.map(function (o, i) { return '<button class="op en" type="button" data-i="' + i + '"><span class="l">' + L[i] + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '</div>' +
      '<div class="fb"></div></div>';
  }
  function reveal(el, q, pick) {
    el.classList.add('rev', 'ans'); el.classList.toggle('good', pick === q.a); el.classList.toggle('badq', pick !== q.a);
    $$('.op', el).forEach(function (b, i) { b.classList.toggle('right', i === q.a); b.classList.toggle('wrong', i === pick && pick !== q.a); b.classList.toggle('pick', i === pick); });
    var fb = $('.fb', el);
    fb.innerHTML = (pick === q.a ? '<b>صح</b>' : '<b>الإجابة الصح: ' + L[q.a] + '</b>') + (q.w ? '<span style="display:block">' + q.w + '</span>' : '') + (q.nt ? '<span class="nt">' + q.nt + '</span>' : '');
  }
  function mount(box, list, mode) {
    box.innerHTML = list.map(function (q, k) { return qHTML(q, k, mode); }).join('');
    var map = {}; list.forEach(function (q) { map[q.id] = q; });
    $$('.q', box).forEach(function (el) {
      var q = map[el.dataset.id];
      if (mode === 'practice' && ANS[q.id] != null) reveal(el, q, ANS[q.id]);
      $$('.op', el).forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.dataset.i;
          if (mode === 'exam') { if (box.dataset.locked) return; $$('.op', el).forEach(function (x) { x.classList.toggle('pick', x === b); }); el.classList.add('ans'); store[q.id] = i; examProg(); return; }
          ANS[q.id] = i; save('en-ans', ANS); reveal(el, q, i); bankProg();
        });
      });
    });
  }

  /* lists */
  $$('.qlist').forEach(function (box) {
    var s = box.dataset.set.split(':'), list = [];
    if (s[0] === 'topic') list = window.QB.filter(function (q) { return q.t === s[1]; });
    if (s[0] === 'read') { var p = window.RQ.filter(function (x) { return x.id === s[1]; })[0]; list = p ? p.q : []; }
    if (s[0] === 'gen') { list = shuffle(window.QG).slice(0, +s[1]); }
    if (s[0] === 'genb') list = window.QGB.filter(function (q) { return q.t === s[1]; });
    mount(box, list, 'practice');
  });
  var mg = $('#moreGen'); if (mg) mg.addEventListener('click', function () { var box = $('.qlist[data-set^="gen"]'); mount(box, shuffle(window.QG).slice(0, 10), 'practice'); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  /* bank tools */
  function bankProg() {
    var pr = $('#bprog'); if (!pr) return;
    var tot = window.QB.length, a = 0, r = 0; window.QB.forEach(function (q) { if (ANS[q.id] != null) { a++; if (ANS[q.id] === q.a) r++; } });
    pr.textContent = 'جاوبت ' + a + ' من ' + tot + ' · صح ' + r;
  }
  bankProg();
  $$('.tools .chip[data-f]').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('.tools .chip[data-f]').forEach(function (x) { x.classList.toggle('on', x === c); });
      var f = c.dataset.f, map = {}; window.QB.concat(window.QGB).forEach(function (q) { map[q.id] = q; });
      $$('.q').forEach(function (el) { var q = map[el.dataset.id]; if (!q) return; var a = ANS[q.id]; var show = f === 'all' || (f === 'wrong' && a != null && a !== q.a) || (f === 'todo' && a == null); el.classList.toggle('hide', !show); });
    });
  });
  var ra = $('#resetAns'); if (ra) ra.addEventListener('click', function () { ANS = {}; save('en-ans', ANS); location.reload(); });

  /* exam */
  var exN = 0, exList = [];
  function examProg() { var p = $('#exProg'); if (p) p.textContent = 'جاوبت ' + Object.keys(store).length + ' من ' + exN; }
  $$('#exStart [data-n]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.dataset.n;
      if (n === '120') { exList = shuffle(window.QB.concat(shuffle(window.QGB.concat(window.QG)).slice(0, 120 - window.QB.length))); }
      else if (n === 'gen120') { var pool = shuffle(window.QGB); exList = shuffle(pool.concat(shuffle(window.QG).slice(0, 120 - pool.length))); }
      else exList = shuffle(window.QB).slice(0, +n);
      exN = exList.length; store = {};
      $('#exStart').classList.add('hide'); $('#exRun').classList.remove('hide'); $('#exRes').classList.add('hide');
      var box = $('#exList'); delete box.dataset.locked; mount(box, exList, 'exam'); examProg(); window.scrollTo(0, 0);
    });
  });
  function submit() {
    var box = $('#exList'); box.dataset.locked = '1';
    var right = 0, per = {};
    exList.forEach(function (q) {
      var el = box.querySelector('.q[data-id="' + q.id + '"]'); var p = store[q.id];
      per[q.t] = per[q.t] || [0, 0]; per[q.t][1]++;
      if (p === q.a) { right++; per[q.t][0]++; }
      reveal(el, q, p == null ? -1 : p); if (p == null) el.classList.remove('ans');
    });
    var miss = exN - Object.keys(store).length;
    var rows = Object.keys(per).map(function (t) { var v = per[t]; var weak = v[0] / v[1] < 0.8; return '<div class="rw"><span>' + window.TOPIC_AR[t] + (weak ? ' · <a href="' + window.TOPIC_PAGE[t] + '">راجعها</a>' : '') + '</span><b dir="ltr">' + v[0] + ' / ' + v[1] + '</b></div>'; }).join('');
    var r = $('#exRes'); r.classList.remove('hide');
    r.innerHTML = '<div class="res"><div>نتيجتك</div><div class="big">' + right + ' / ' + exN + '</div><div class="note">' + Math.round(right / exN * 100) + '%' + (miss ? ' · سبت ' + miss + ' سؤال من غير إجابة' : '') + '</div>' + rows + '<p class="note">الأسئلة تحت دلوقتي فيها الإجابات الصح. الوحدة اللي أقل من 80% جنبها لينك «راجعها».</p><button class="btn" type="button" onclick="location.reload()">امتحان جديد</button></div>';
    $('#exSubmit').classList.add('hide'); $('#exSubmit2').classList.add('hide');
    r.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  ['#exSubmit', '#exSubmit2'].forEach(function (s) { var b = $(s); if (b) b.addEventListener('click', submit); });

  /* idioms */
  var se = $('#isearch'); if (se) se.addEventListener('input', function () { var v = se.value.trim().toLowerCase(); $$('#ilist .idm').forEach(function (d) { d.classList.toggle('hide', v && d.dataset.s.indexOf(v) < 0); }); });
  var hm = $('#hideM'); if (hm) hm.addEventListener('click', function () { var l = $('#ilist'); l.classList.toggle('hidem'); hm.textContent = l.classList.contains('hidem') ? 'اظهر المعاني' : 'خبّي المعاني وسمّع لنفسك'; $$('#ilist .idm').forEach(function (d) { d.classList.remove('show'); }); l.scrollIntoView({ behavior: 'smooth' }); });
  $$('#ilist .idm').forEach(function (d) { d.addEventListener('click', function () { if ($('#ilist').classList.contains('hidem')) d.classList.toggle('show'); }); });

  /* long responses saved */
  var LR = load('en-lr', {});
  $$('textarea[data-k]').forEach(function (t) { t.value = LR[t.dataset.k] || ''; t.addEventListener('input', function () { LR[t.dataset.k] = t.value; save('en-lr', LR); }); });
})();
