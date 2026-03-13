"use client";

import { useEffect, useState } from "react";
import UserNav from "../../components/UserNav";
import { apiRequestAuth } from "../../services/api";
import { useAuthGuard } from "../../services/useAuthGuard";
import FcmRegister from "../../components/FcmRegister";

export default function UserDashboard() {
  useAuthGuard("resident");
  const [data, setData] = useState(null);
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiRequestAuth("/api/user/dashboard");
        setData(res);
        const n = await apiRequestAuth("/api/user/notifications");
        setNotes(n);
      } catch (err) {
        if (err.status === 401 || err.status === 403) return;
        setError("Failed to load dashboard");
      }
    }
    load();
  }, []);

  return (
    <main className="max-w-5xl mx-auto p-8">
      <UserNav />
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {error ? <p className="text-red-600 text-sm mt-2">{error}</p> : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="border rounded p-4">Pending Count: {data ? data.pending.count : "--"}</div>
        <div className="border rounded p-4">Pending Amount: ₹{data ? data.pending.total : "--"}</div>
        <div className="border rounded p-4">Payments: {data ? data.history.length : "--"}</div>
      </div>

      <FcmRegister />

      <div className="mt-6 border rounded">
        <h2 className="text-lg font-semibold p-4">Notifications</h2>
        <ul className="p-4 space-y-2 text-sm">
          {notes.slice(0, 5).map((n) => (
            <li key={n.id} className="border-b pb-2">
              <div className="font-medium">{n.title}</div>
              <div className="text-neutral-600">{n.message}</div>
            </li>
          ))}
          {notes.length === 0 ? <li className="text-neutral-500">No notifications</li> : null}
        </ul>
      </div>
    </main>
  );
}
