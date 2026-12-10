// Runtime API base URL resolver supporting same-origin Express, local dev servers, and remote deployments

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);
const KNOWN_STATIC_DEV_PORTS = new Set(["5500", "5501", "5502", "5173", "4173", "3000", "8000", "8080"]);

function normalizeApiBase(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";
  const noTrailing = trimmed.replace(/\/+$/, "");
  if (noTrailing === "/api" || noTrailing.endsWith("/api")) return noTrailing;
  return `${noTrailing}/api`;
}

export function isFileProtocol() {
  return typeof window !== "undefined" && window.location?.protocol === "file:";
}

export function getConfiguredRemoteApiUrl() {
  if (typeof window === "undefined") return "";
  const globalOverride =
    window.__FESEKAA_API_URL__ ||
    window.FESEKAA_CONFIG?.apiBaseUrl ||
    "";
  if (String(globalOverride).trim()) {
    return normalizeApiBase(globalOverride);
  }
  const metaEl = document.querySelector('meta[name="fesekaa-api-url"]');
  const metaContent = metaEl?.getAttribute("content") || "";
  if (String(metaContent).trim()) {
    return normalizeApiBase(metaContent);
  }
  return "";
}

export function getApiBaseUrl() {
  if (isFileProtocol()) {
    return null;
  }

  const configured = getConfiguredRemoteApiUrl();
  if (configured) {
    return configured;
  }

  // If opened from a separate static frontend dev server (e.g. VS Code Live Server :5500),
  // target the Express backend on port 5000 instead of sending POST requests to the static server (which causes HTTP 405).
  if (typeof window !== "undefined") {
    const { hostname, port, protocol } = window.location;
    if (LOCAL_HOSTNAMES.has(hostname) && KNOWN_STATIC_DEV_PORTS.has(String(port || ""))) {
      return `${protocol}//${hostname}:5000/api`;
    }
  }

  return "/api";
}
