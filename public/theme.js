// Restore the theme before first paint. An external script respects script-src 'self'.
(function () {
  try {
    var stored = localStorage.getItem("rymark.theme");
    var dark = stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {
    /* Storage may be unavailable. */
  }
})();
