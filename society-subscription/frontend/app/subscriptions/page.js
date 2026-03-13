"use client";

import { useEffect, useState } from "react";
import UserNav from "../../components/UserNav";
import { apiRequestAuth } from "../../services/api";
import { useAuthGuard } from "../../services/useAuthGuard";

export default function UserSubscriptions() {
  useAuthGuard("resident");
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiRequestAuth("/api/user/subscriptions");
        setRecords(data);
      } catch (err) {
        if (err.status === 401 || err.status === 403) return;
        setError("Failed to load subscriptions");
      }
    }
    load();
  }, []);

  return (
    <main className="max-w-5xl mx-auto p-8">
      <UserNav />
      <h1 className="text-2xl font-semibold">Subscriptions</h1>
      {error ? <p className="text-red-600 text-sm mt-2">{error}</p> : null}

      <div className="mt-6 border rounded">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100">
            <tr>
              <th className="text-left p-2">Month</th>
              <th className="text-left p-2">Amount</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Mode</th>
              <th className="text-left p-2">Receipt</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-2">
                  <a className="text-emerald-700" href={`/subscriptions/${r.year}-${String(r.month).padStart(2, "0")}`}>
                    {r.month}/{r.year}
                  </a>
                </td>
                <td className="p-2">₹{r.amount}</td>
                <td className="p-2">{r.status}</td>
                <td className="p-2">{r.payment_mode_paid || r.payment_mode || "-"}</td>
                <td className="p-2">
                  {r.payment_id ? <a className="text-emerald-700" href={`/subscriptions/${r.year}-${String(r.month).padStart(2, "0")}`}>View</a> : "-"}
                </td>
              </tr>
            ))}
            {records.length === 0 ? (
              <tr><td className="p-3 text-neutral-500" colSpan="5">No records</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}
