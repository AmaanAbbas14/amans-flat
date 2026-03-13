const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function apiRequest(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    const message = await res.text();
    const err = new Error(message || "Request failed");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function apiRequestAuth(path, options = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(`${BASE}${path}`, { ...options, headers, cache: "no-store" });
  if (!res.ok) {
    const message = await res.text();
    const err = new Error(message || "Request failed");
    err.status = res.status;
    throw err;
  }
  return res.json();
}
