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
