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
