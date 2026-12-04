// Connect your own backend here. Set VITE_API_URL in a .env file, for example:
//   VITE_API_URL=https://api.example.com
// and adjust the endpoint paths to match your server.
const API_URL = import.meta.env.VITE_API_URL;

async function post(path, body) {
  if (!API_URL) {
    throw new Error("No backend is connected yet.");
  }

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error((await res.text()) || `Request failed (${res.status})`);
  }
}

export async function signIn(provider, { redirect, ...data } = {}) {
  await post(`/auth/signin/${provider}`, data);
  return { ok: true };
}

export async function register(data) {
  await post("/auth/register", data);
}
