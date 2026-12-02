// Кафе «Лимон» — інтерактив без фреймворків
(function () {
  "use strict";

  var OPEN_HOUR = 11;  // 11:00
  var CLOSE_HOUR = 19; // 19:00

  // --- Шапка: тінь при прокрутці ---
  var topbar = document.querySelector(".topbar");
  var callbar = document.getElementById("callbar");
  function onScroll() {
    var y = window.scrollY;
    topbar.classList.toggle("is-scrolled", y > 8);
    if (callbar) callbar.classList.toggle("is-visible", y > 420);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // --- Мобільне меню ---
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
  }
  burger.addEventListener("click", function () {
    setMenu(!nav.classList.contains("is-open"));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  // --- Фільтр меню ---
  var tabs = document.querySelectorAll(".tab");
  var dishes = document.querySelectorAll(".dish");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var filter = tab.getAttribute("data-filter");
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      dishes.forEach(function (d) {
        var show = filter === "all" || d.getAttribute("data-cat") === filter;
        d.classList.toggle("is-hidden", !show);
      });
    });
  });

  // --- Статус «Відчинено / Зачинено» (за київським часом) ---
  function kyivNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Kyiv", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false
      }).formatToParts(new Date());
      var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { h: parseInt(get("hour"), 10) % 24, m: parseInt(get("minute"), 10), d: days[get("weekday")] };
    } catch (e) {
      var n = new Date();
      return { h: n.getHours(), m: n.getMinutes(), d: n.getDay() };
    }
  }

  function updateStatus() {
    var now = kyivNow();
    var mins = now.h * 60 + now.m;
    var open = mins >= OPEN_HOUR * 60 && mins < CLOSE_HOUR * 60;

    var status = document.getElementById("open-status");
    var text = status.querySelector(".status__text");
    status.classList.toggle("is-open", open);
    status.classList.toggle("is-closed", !open);

    var hoursNow = document.getElementById("hours-now");
    if (open) {
      var left = CLOSE_HOUR * 60 - mins;
      text.textContent = "Зараз відчинено · до 19:00";
      hoursNow.textContent = left <= 60
        ? "Зачиняємося за " + left + " хв — встигніть!"
        : "Зараз відчинено — заходьте!";
    } else {
      var tomorrow = mins >= CLOSE_HOUR * 60;
      text.textContent = "Зачинено · відкриємось " + (tomorrow ? "завтра" : "сьогодні") + " об 11:00";
      hoursNow.textContent = "Зараз зачинено. Відкриємось " + (tomorrow ? "завтра" : "сьогодні") + " об 11:00";
    }

    var today = document.querySelector('.week li[data-day="' + now.d + '"]');
    document.querySelectorAll(".week li").forEach(function (li) { li.classList.remove("is-today"); });
    if (today) today.classList.add("is-today");
  }
  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  // --- Рік у підвалі ---
  document.getElementById("year").textContent = new Date().getFullYear();

  // --- Плавна поява блоків ---
  if ("IntersectionObserver" in window) {
    var items = document.querySelectorAll(".feature, .dish, .events__card, .hours__card, .map, .contact");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }
})();
