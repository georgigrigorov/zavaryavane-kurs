// progress: saved only with the visitor's consent, only in this browser
(function () {
  var CK = 'zk-consent', PK = 'zk-progress', TOTAL = 10;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function load() { try { return JSON.parse(get(PK)) || { v: {}, q: {} }; } catch (e) { return { v: {}, q: {} }; } }
  function save(p) { if (consent() === 'yes') set(PK, JSON.stringify(p)); }
  function consent() { return get(CK); }
  var mod = document.body.getAttribute('data-module');

  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function decide(yes) {
    set(CK, yes ? 'yes' : 'no');
    if (yes) { var p = load(); if (mod) { p.v[mod] = 1; p.last = +mod; } if (pending) { p.q[pending.m] = merge(p.q[pending.m], pending); pending = null; } save(p); }
    else del(PK);
    var b = document.getElementById('consent-banner'); if (b) b.remove();
    document.querySelectorAll('.consent-inline').forEach(function (x) {
      x.innerHTML = yes ? '<span class="ok">✓ Запазено. Ще го видиш в менюто и на началната страница.</span>' : 'Добре, нищо не се запазва.';
    });
    render();
  }

  function askHtml(text) {
    return '<p>' + text + '</p><p class="small">Данните остават само в този браузър. Не се изпращат никъде и няма бисквитки. Можеш да ги изтриеш по всяко време от долната част на страницата.</p>' +
      '<div class="consent-actions"><button type="button" class="btn" data-c="yes">Да, запазвай</button><button type="button" class="btn secondary" data-c="no">Не, благодаря</button></div>';
  }
  function wire(box) { box.addEventListener('click', function (e) { var c = e.target.getAttribute && e.target.getAttribute('data-c'); if (c) decide(c === 'yes'); }); }

  function banner() {
    if (consent() || document.getElementById('consent-banner')) return;
    var b = mk('div', 'consent-banner', askHtml('<b>Да запазвам ли напредъка ти?</b> Ще помня кои модули си отворил и резултатите от самопроверките, за да продължиш оттам, докъдето си стигнал.'));
    b.id = 'consent-banner'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Запазване на напредъка');
    wire(b); document.body.appendChild(b);
  }

  function merge(old, r) { return { r: r.r, t: r.t, b: Math.max(r.r, old ? old.b : 0), d: Date.now() }; }
  var pending = null;

  function render() {
    var p = consent() === 'yes' ? load() : { v: {}, q: {} };
    document.querySelectorAll('[data-m]').forEach(function (a) {
      var m = a.getAttribute('data-m'), q = p.q[m], st = a.querySelector('.st');
      if (!st) { st = mk('span', 'st'); a.appendChild(st); }
      a.classList.remove('m-done', 'm-seen', 'm-perfect');
      if (q) { a.classList.add('m-done'); if (q.b === q.t) a.classList.add('m-perfect'); st.textContent = q.b === q.t ? '✓' : (a.classList.contains('card') ? 'тест ' : '') + q.b + '/' + q.t; st.title = 'Най-добър резултат: ' + q.b + ' от ' + q.t; }
      else if (p.v[m]) { a.classList.add('m-seen'); st.textContent = a.classList.contains('card') ? 'отворен' : '•'; st.title = 'Отворен, тестът не е направен'; }
      else { st.textContent = ''; st.title = ''; }
    });
    var r = document.getElementById('resume');
    if (r) {
      var done = Object.keys(p.q).length, start = document.getElementById('start-btn');
      if (consent() === 'yes' && (done || p.last)) {
        var next = p.last || 1;
        if (p.q[next] && next < TOTAL) next++;
        r.innerHTML = '<div class="resume"><div class="bar"><span style="width:' + (done / TOTAL * 100) + '%"></span></div><div class="resume-row"><span>' + done + ' от ' + TOTAL + ' модула с направен тест</span><a class="btn" href="modul-' + next + '.html">Продължи с модул ' + next + '</a></div></div>';
        if (start) start.style.display = 'none';
      } else { r.innerHTML = ''; if (start) start.style.display = ''; }
    }
    var c = document.getElementById('progress-ctl');
    if (c) {
      c.innerHTML = consent() === 'yes'
        ? 'Напредъкът ти се пази в този браузър. <button type="button" class="linkbtn" data-a="clear">Изтрий го и спри да пазиш</button>'
        : '<button type="button" class="linkbtn" data-a="on">Запазвай напредъка ми в този браузър</button>';
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.getAttribute && e.target.getAttribute('data-a');
    if (a === 'clear') { del(PK); set(CK, 'no'); render(); }
    if (a === 'on') decide(true);
  });

  window.ZK = {
    quizDone: function (box, right, total) {
      var r = { m: mod, r: right, t: total };
      if (consent() === 'yes') { var p = load(); p.q[mod] = merge(p.q[mod], r); p.v[mod] = 1; p.last = +mod; save(p); render(); var prev = p.q[mod]; if (prev.b > right) box.appendChild(mk('p', 'small', 'Най-добрият ти резултат досега: ' + prev.b + ' от ' + total + '.')); return; }
      if (consent() === 'no') return;
      pending = r;
      var b = document.getElementById('consent-banner'); if (b) b.remove();
      var x = mk('div', 'consent-inline', askHtml('<b>Да запазя ли резултата?</b> Така ще виждаш в менюто кои модули си минал и ще продължиш оттам, докъдето си стигнал.'));
      wire(x); box.appendChild(x);
    }
  };

  if (consent() === 'yes' && mod) { var p = load(); p.v[mod] = 1; p.last = +mod; save(p); }
  render();
  if (!consent()) setTimeout(banner, mod ? 8000 : 1500);
})();
(function () {
  // theme toggle
  var root = document.documentElement;
  try { var saved = localStorage.getItem('theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}
  var tbtn = document.getElementById('theme');
  if (tbtn) tbtn.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') ? root.getAttribute('data-theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
  var mbtn = document.getElementById('menu');
  if (mbtn) mbtn.addEventListener('click', function () { document.body.classList.toggle('nav-open'); });

  // quiz
  var box = document.getElementById('quiz');
  if (!box) return;
  var data = JSON.parse(document.getElementById('quiz-data').textContent);
  var i = 0, answers = [];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function renderQ() {
    var item = data[i];
    box.innerHTML = '';
    box.appendChild(el('h2', null, 'Самопроверка'));
    box.appendChild(el('div', 'progress', 'Въпрос ' + (i + 1) + ' от ' + data.length));
    if (item.x) { var xt = el('span', 'exam-tag', 'На изпита'); xt.title = 'Въпрос от изпитен тест за заварчик'; box.appendChild(xt); }
    box.appendChild(el('div', 'q', item.q));
    var opts = el('div', 'opts');
    item.o.forEach(function (text, k) {
      var b = el('button', 'opt', text);
      b.type = 'button';
      b.addEventListener('click', function () { choose(k, opts); });
      opts.appendChild(b);
    });
    box.appendChild(opts);
  }

  function choose(k, opts) {
    var item = data[i];
    var ok = k === item.a;
    answers[i] = k;
    Array.prototype.forEach.call(opts.children, function (b, j) {
      b.disabled = true;
      if (j === item.a) b.classList.add('correct');
      else if (j === k) b.classList.add('wrong');
    });
    var fb = el('div', 'feedback ' + (ok ? 'ok' : 'bad'));
    fb.appendChild(el('b', null, ok ? 'Вярно.' : 'Не съвсем. Верният отговор е: ' + item.o[item.a]));
    fb.appendChild(document.createTextNode(item.e));
    box.appendChild(fb);
    var act = el('div', 'actions');
    var nx = el('button', 'btn', i < data.length - 1 ? 'Следващ въпрос' : 'Виж резултата');
    nx.type = 'button';
    nx.addEventListener('click', function () { i++; if (i < data.length) renderQ(); else renderResult(); box.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    act.appendChild(nx);
    box.appendChild(act);
    nx.focus({ preventScroll: true });
  }

  function renderResult() {
    var right = answers.filter(function (a, j) { return a === data[j].a; }).length;
    box.innerHTML = '';
    box.appendChild(el('h2', null, 'Резултат'));
    box.appendChild(el('div', 'score', right + ' от ' + data.length));
    box.appendChild(el('p', null, right === data.length ? 'Отлично. Можеш да продължиш към следващия модул.' : 'Прегледай грешните въпроси по-долу и прочети отново съответната част от модула.'));
    var ul = el('ul', 'review');
    data.forEach(function (item, j) {
      var ok = answers[j] === item.a;
      var li = el('li');
      li.appendChild(el('span', 'tag ' + (ok ? 'ok' : 'bad'), ok ? '✓ ' : '✗ '));
      li.appendChild(document.createTextNode(item.q));
      if (item.x) { var xt = el('span', 'exam-tag', 'На изпита'); li.appendChild(document.createTextNode(' ')); li.appendChild(xt); }
      if (!ok) { var p = el('div', null, 'Верен отговор: ' + item.o[item.a]); p.style.color = 'var(--muted)'; li.appendChild(p); }
      ul.appendChild(li);
    });
    box.appendChild(ul);
    var act = el('div', 'actions');
    var again = el('button', 'btn secondary', 'Опитай пак');
    again.type = 'button';
    again.addEventListener('click', function () { i = 0; answers = []; renderQ(); });
    act.appendChild(again);
    box.appendChild(act);
    if (window.ZK) window.ZK.quizDone(box, right, data.length);
  }

  renderQ();
})();

// formula tooltips (tap to toggle) and calculators
(function () {
  document.addEventListener('click', function (e) {
    var term = e.target.closest && e.target.closest('.term');
    document.querySelectorAll('.term.open').forEach(function (x) { if (x !== term) x.classList.remove('open'); });
    if (term) term.classList.toggle('open');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.term.open').forEach(function (x) { x.classList.remove('open'); x.blur(); });
  });
  var fmt = function (x, d) { return x.toFixed(d).replace('.', ','); };
  var num = function (el) { var v = parseFloat(String(el.value).replace(',', '.')); return isNaN(v) ? 0 : v; };
  var calcs = {
    ceq: function (box, out) {
      var g = {}; box.querySelectorAll('input').forEach(function (i) { g[i.name] = num(i); });
      var v = g.C + g.Mn / 6 + (g.Cr + g.Mo + g.V) / 5 + (g.Ni + g.Cu) / 15;
      var band = v < 0.25 ? 'без ограничения' : v < 0.35 ? 'добра' : v < 0.45 ? 'ограничена: при дебел лист или студ, подгряване' : 'трудна: почти сигурно подгряване';
      out.innerHTML = '<span class="big">Cекв ≈ ' + fmt(v, 2) + '</span>Заваряемост: ' + band + '.';
    },
    current: function (box, out) {
      var d = parseFloat(box.querySelector('[name=d]').value);
      var alloy = box.querySelector('[name=m]').value === 'alloy';
      var pos = box.querySelector('[name=pos]').checked;
      var lo = alloy ? 30 : 40, hi = alloy ? 30 : 50;
      var f = pos ? 0.875 : 1;
      var a = Math.round(lo * d * f / 5) * 5, b = Math.round(hi * d * f / 5) * 5;
      out.innerHTML = '<span class="big">I ≈ ' + (a === b ? a : a + '–' + b) + ' A</span>' + (pos ? 'Свалено с около 12 % за вертикално или таван. ' : '') + 'Провери границите на кутията и направи проба на отпадък.';
    },
    speed: function (box, out) {
      var g = {}; box.querySelectorAll('input').forEach(function (i) { g[i.name] = num(i); });
      var F = 1.2 * g.z * g.z / 2;
      var v = F > 0 ? g.a * g.I / (7.8 * F) : 0;
      out.innerHTML = '<span class="big">Vз ≈ ' + fmt(v, 1) + ' m/h ≈ ' + fmt(v * 100 / 60, 0) + ' см/мин</span>Сечение на шева ≈ ' + fmt(F, 0) + ' мм². На практика 10–20 см/мин е обичайно за електрожен.';
    },
    passes: function (box, out) {
      var F = num(box.querySelector('[name=F]')), d = num(box.querySelector('[name=d]'));
      var lo = F - 7 * d <= 0 ? 1 : Math.ceil((F - 7 * d) / (10 * d) + 1);
      out.innerHTML = '<span class="big">n ≈ ' + lo + (lo === 1 ? ' слой' : ' слоя') + '</span>Сметнато със средните стойности F1 = 7 × d и Fсл = 10 × d.';
    },
    strength: function (box, out) {
      var g = {}; box.querySelectorAll('input').forEach(function (i) { g[i.name] = num(i); });
      var A = g.a * g.l, tau = A > 0 ? g.F * 1000 / A : 0, ok = tau <= g.t;
      out.innerHTML = '<span class="big">τ ≈ ' + fmt(tau, 1) + ' MPa ' + (ok ? '≤ ' : '> ') + fmt(g.t, 0) + '</span>' + (ok ? 'Шевът издържа. Резерв: ' + fmt(tau > 0 ? g.t / tau : 0, 1) + ' пъти.' : 'Шевът е малък за тази сила: увеличи a или дължината.');
    },
    az: function (box, out, src) {
      var z = box.querySelector('[name=z]'), a = box.querySelector('[name=a]');
      if (src === a) z.value = fmt(num(a) * 1.414, 1).replace(',', '.'); else a.value = fmt(num(z) * 0.707, 1).replace(',', '.');
      out.innerHTML = '<span class="big">a' + fmt(num(a), 1) + ' ≈ z' + fmt(num(z), 1) + '</span>На чертежа гледай буквата: a5 е по-голям шев от z5.';
    }
  };
  document.querySelectorAll('.calc').forEach(function (box) {
    var fn = calcs[box.getAttribute('data-calc')], out = box.querySelector('.calc-out');
    if (!fn) return;
    box.addEventListener('input', function (e) { fn(box, out, e.target); });
    box.addEventListener('change', function (e) { fn(box, out, e.target); });
    fn(box, out, null);
  });
})();
