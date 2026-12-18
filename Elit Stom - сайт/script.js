/* Elit Stom. Все ссылки работают и без этого файла: скрипт добавляет меню,
   поиск по прайсу, сборку сообщения и закреплённую кнопку записи. */
(function () {
  'use strict';

  var PHONE = '77008189060';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Меню на телефоне ---------- */
  var burger = $('.burger');
  var root = document.documentElement;

  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 1120px)').addEventListener('change', function () { setMenu(false); });

  /* ---------- Прайс-лист: переход к нужной категории ---------- */
  var cats = $$('.pcat');

  function openFromHash() {
    var id = location.hash.slice(1);
    if (id.indexOf('price-') !== 0) return;
    var target = document.getElementById(id);
    if (!target) return;
    if (search.value) { search.value = ''; filter(); }
    cats.forEach(function (c) { c.open = c === target; });
    target.scrollIntoView();
  }

  /* ---------- Прайс-лист: поиск ---------- */
  var search = $('#q');
  var empty = $('#empty');
  var norm = function (s) { return s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); };
  var index = cats.map(function (cat) {
    return {
      el: cat,
      groups: $$('.pgroup', cat).map(function (g) {
        var title = norm(cat.querySelector('summary').textContent + ' ' + g.querySelector('h4').textContent);
        return {
          el: g,
          rows: $$('li', g).map(function (li) {
            return { el: li, text: title + ' ' + norm(li.querySelector('span').firstChild.textContent) };
          })
        };
      })
    };
  });

  function filter() {
    // Короткая основа слова, чтобы «коронки» находили «коронка»
    var words = norm(search.value).split(' ').filter(Boolean).map(function (w) {
      return w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w;
    });
    var total = 0;
    index.forEach(function (c) {
      var inCat = 0;
      c.groups.forEach(function (g) {
        var inGroup = 0;
        g.rows.forEach(function (r) {
          var hit = words.every(function (w) { return r.text.indexOf(w) > -1; });
          r.el.hidden = !hit;
          if (hit) inGroup++;
        });
        g.el.hidden = !inGroup;
        inCat += inGroup;
      });
      c.el.hidden = !inCat;
      c.el.open = words.length > 0 && inCat > 0;
      total += inCat;
    });
    empty.hidden = total > 0;
  }
  search.addEventListener('input', filter);

  window.addEventListener('hashchange', openFromHash);
  // Повторный клик по той же ссылке не меняет адрес, поэтому обрабатываем и его
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#price-"]');
    if (a && a.getAttribute('href') === location.hash) openFromHash();
  });
  if (location.hash.indexOf('#price-') === 0) openFromHash();
  else if (window.innerWidth >= 900) cats[0].open = true;

  /* ---------- Сообщение для WhatsApp ---------- */
  var form = $('#bookForm');

  function updateMessage() {
    var need = form.elements.need.value;
    var branch = form.elements.branch.value;
    var text = 'Здравствуйте! ' + need + (branch ? ' Удобный филиал: ' + branch + '.' : '') +
      ' Подскажите, пожалуйста, ближайшее свободное время.';
    $('#bookMsg').textContent = text;
    $('#bookBtn').href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
  }
  form.addEventListener('change', updateMessage);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  updateMessage();

  /* ---------- Закреплённая запись: прячем, когда на экране уже есть главная кнопка ---------- */
  var dock = $('#dock');
  if ('IntersectionObserver' in window) {
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.isIntersecting ? visible.add(en.target) : visible.delete(en.target); });
      dock.classList.toggle('is-on', visible.size === 0);
    });
    $$('[data-hide-dock]').forEach(function (el) { io.observe(el); });
  } else {
    dock.classList.add('is-on');
  }
})();
