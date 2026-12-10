// Application entry point loader - Start
(function () {
  if (window.__FESEKAA_ENTRY_LOADED__) return;
  window.__FESEKAA_ENTRY_LOADED__ = true;

  if (window.location && window.location.protocol === "file:") {
    document.addEventListener("DOMContentLoaded", function () {
      var banner = document.createElement("div");
      banner.className = "file-protocol-warning";
      banner.setAttribute("role", "alert");
      banner.textContent =
        "FESEKAA must be opened through an HTTP/HTTPS server (for example http://localhost:5000) rather than directly via file:// so authentication, API requests, and ES modules can run.";
      document.body.insertBefore(banner, document.body.firstChild);
    });
    return;
  }

  var entryScript = document.createElement("script");
  entryScript.type = "module";
  entryScript.src = "./java-script/script.js";
  document.head.appendChild(entryScript);
})();
// Application entry point loader - End
