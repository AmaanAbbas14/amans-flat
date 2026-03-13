"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../services/api";

export default function UserLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await apiRequest("/api/user/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      router.push("/dashboard");
    } catch (err) {
      setError("Invalid user credentials");
    }
  }

  return (
    <main className="max-w-lg mx-auto p-8">
      <h1 className="text-2xl font-semibold">User Login</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <input className="w-full border rounded px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full border rounded px-3 py-2" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full bg-emerald-600 text-white rounded py-2">Login</button>
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
      </form>
    </main>
  );
}
