// Initial application setup and pre-paint theme/language bootstrap - Start
(function () {
  var THEME_COOKIE_NAME = "fesekaa_theme";

  function readThemeCookie() {
    try {
      var pairs = document.cookie ? document.cookie.split(";") : [];
      for (var i = 0; i < pairs.length; i += 1) {
        var parts = pairs[i].trim().split("=");
        if (parts[0] === THEME_COOKIE_NAME) {
          return decodeURIComponent(parts[1] || "") === "dark" ? "dark" : "light";
        }
      }
    } catch (error) {
      return "light";
    }
    return "light";
  }

  function writeThemeCookie(theme) {
    try {
      var normalized = theme === "dark" ? "dark" : "light";
      document.cookie =
        THEME_COOKIE_NAME +
        "=" +
        encodeURIComponent(normalized) +
        "; path=/; max-age=31536000; SameSite=Lax";
    } catch (error) {
      // Ignore cookie restriction
    }
  }

  function applyDocumentThemeMeta(theme) {
    var isDark = theme === "dark";
    var root = document.documentElement;
    if (root) {
      root.classList.toggle("dark-mode", isDark);
    }
    if (document.body) {
      document.body.classList.toggle("dark-mode", isDark);
    }
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#12100E" : "#FFF9F3");
    }
    var schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (schemeMeta) {
      schemeMeta.setAttribute("content", isDark ? "dark" : "light");
    }
    return isDark;
  }

  function applyDocumentDirectionAttrs() {
    var root = document.documentElement;
    if (root) {
      root.lang = "en";
      root.dir = "ltr";
    }
    return "ltr";
  }

  function prepareInitialStartup() {
    if (document.documentElement) {
      document.documentElement.classList.add("fesekaa-splash-pending");
    }
    applyDocumentThemeMeta(readThemeCookie());
    applyDocumentDirectionAttrs();
  }

  window.__FESEKAA_PREBOOT__ = {
    applyDocumentThemeMeta: applyDocumentThemeMeta,
    applyDocumentDirectionAttrs: applyDocumentDirectionAttrs,
    readThemeCookie: readThemeCookie,
    writeThemeCookie: writeThemeCookie,
  };

  prepareInitialStartup();
})();
// Initial application setup and pre-paint theme/language bootstrap - End
