/* Transitions douces entre les pages : fondu + léger glissement. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var st = document.createElement("style");
  st.textContent =
    "body{animation:pgIn .55s cubic-bezier(.22,.61,.36,1) both}" +
    "@keyframes pgIn{from{opacity:0;transform:translateY(10px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}" +
    "body.pg-out{transition:opacity .32s ease,transform .32s ease,filter .32s ease;opacity:0;transform:translateY(-8px) scale(.995);filter:blur(2px)}" +
    "@media (prefers-reduced-motion:reduce){body{animation:none}body.pg-out{transition:opacity .15s;transform:none;filter:none}}";
  document.head.appendChild(st);

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    document.body.classList.add("pg-out");
    setTimeout(function () { location.href = url.href; }, reduce ? 150 : 320);
  });

  window.addEventListener("pageshow", function (e) {
    if (e.persisted) document.body.classList.remove("pg-out");
  });
})();
