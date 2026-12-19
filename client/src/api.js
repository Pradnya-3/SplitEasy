// Talks to the Express server and attaches the login token to every request
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export function getToken() {
  return localStorage.getItem("token");
}
export function saveToken(token) {
  localStorage.setItem("token", token);
}
export function clearToken() {
  localStorage.removeItem("token");
}

export async function request(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(API + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
    });
  } catch (err) {
    throw new Error("Cannot reach the server. Is it running?");
  }

  const data = await res.json().catch(() => ({}));

  // A bad or expired token: log the user out automatically
  if (res.status === 401 && token) onUnauthorized();

  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}