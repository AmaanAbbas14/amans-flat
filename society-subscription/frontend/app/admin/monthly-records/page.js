"use client";

import { useState } from "react";
import AdminNav from "../../../components/AdminNav";
import { apiRequestAuth } from "../../../services/api";
import { useAuthGuard } from "../../../services/useAuthGuard";

export default function AdminMonthlyRecords() {
  useAuthGuard("admin");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");

  async function loadRecords() {
    try {
      const data = await apiRequestAuth(`/api/admin/monthly-records?month=${month}&year=${year}`);
      setRecords(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) return;
      setError("Failed to load records");
    }
  }

  async function generateRecords() {
    try {
      await apiRequestAuth("/api/admin/monthly-records/generate", {
        method: "POST",
        body: JSON.stringify({ month: Number(month), year: Number(year) })
      });
      await loadRecords();
    } catch (err) {
      setError("Failed to generate");
    }
  }

  async function markPaid(id) {
    try {
      await apiRequestAuth(`/api/admin/monthly-records/${id}/mark-paid`, {
        method: "POST",
        body: JSON.stringify({ payment_mode: "CASH" })
      });
      await loadRecords();
    } catch (err) {
      setError("Failed to mark paid");
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-8">
      <AdminNav />
      <h1 className="text-2xl font-semibold">Monthly Records</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        <input className="border rounded px-3 py-2" placeholder="Month (1-12)" value={month} onChange={(e) => setMonth(e.target.value)} />
        <input className="border rounded px-3 py-2" placeholder="Year (2026)" value={year} onChange={(e) => setYear(e.target.value)} />
        <button className="bg-blue-600 text-white rounded px-4 py-2" onClick={loadRecords}>Load</button>
        <button className="bg-emerald-600 text-white rounded px-4 py-2" onClick={generateRecords}>Generate</button>
      </div>
      {error ? <p className="text-red-600 text-sm mt-2">{error}</p> : null}

      <div className="mt-6 border rounded">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100">
            <tr>
              <th className="text-left p-2">Flat</th>
              <th className="text-left p-2">Owner</th>
              <th className="text-left p-2">Amount</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.flat_number}</td>
                <td className="p-2">{r.owner_name}</td>
                <td className="p-2">₹{r.amount}</td>
                <td className="p-2">{r.status}</td>
                <td className="p-2">
                  {r.status === "PAID" ? "-" : (
                    <button className="text-blue-700" onClick={() => markPaid(r.id)}>Mark Paid</button>
                  )}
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
