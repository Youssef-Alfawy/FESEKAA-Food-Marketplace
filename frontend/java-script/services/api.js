// Shared Fetch API client for FESEKAA backend

import { getApiBaseUrl, isFileProtocol } from "../config.js";

export async function apiRequest(path, options = {}) {
  if (isFileProtocol()) {
    return {
      ok: false,
      status: 0,
      message:
        "FESEKAA cannot send API requests over file://. Open the app via the Express server (e.g. http://localhost:5000) or its hosted HTTPS URL.",
    };
  }

  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return {
      ok: false,
      status: 0,
      message: "API base URL is not configured.",
    };
  }

  const { method = "GET", body = undefined, headers = {} } = options;

  const fetchOptions = {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...headers,
    },
  };

  if (body !== undefined) {
    fetchOptions.headers["Content-Type"] = "application/json";
    fetchOptions.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${apiBase}${path}`, fetchOptions);
  } catch (networkError) {
    return {
      ok: false,
      status: 0,
      message:
        "Unable to reach the FESEKAA backend server. Please verify the API URL and ensure the backend is running.",
      error: networkError,
    };
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    let message = payload?.message || `Request failed with status ${response.status}.`;
    if (response.status === 405 && !payload) {
      message =
        "The web server rejected this API method (HTTP 405). Ensure you are running FESEKAA via the Express server (npm run dev) or configure <meta name=\"fesekaa-api-url\"> to target your deployed backend API.";
    }
    return {
      ok: false,
      status: response.status,
      message,
      field: payload?.field || null,
      code: payload?.code || null,
      data: payload,
    };
  }

  return {
    ok: true,
    status: response.status,
    ...(payload && typeof payload === "object" ? payload : { data: payload }),
  };
}
