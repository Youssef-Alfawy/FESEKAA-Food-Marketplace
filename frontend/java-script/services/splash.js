// Splash screen controller - Start

export function runInitialSplash() {
  const splash = document.getElementById("fesekaa-splash");
  if (!splash) {
    document.documentElement.classList.remove("fesekaa-splash-pending");
    return;
  }

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduced) {
    splash.remove();
    document.documentElement.classList.remove("fesekaa-splash-pending");
    return;
  }

  requestAnimationFrame(() => splash.classList.add("is-animating"));
  window.setTimeout(() => {
    splash.classList.add("is-leaving");
    document.documentElement.classList.remove("fesekaa-splash-pending");
    window.setTimeout(() => splash.remove(), 260);
  }, 1280);
}

// Splash screen controller - End
