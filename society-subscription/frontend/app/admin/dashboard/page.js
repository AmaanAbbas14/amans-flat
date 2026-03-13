"use client";

import { useEffect, useState } from "react";
import AdminNav from "../../../components/AdminNav";
import { apiRequestAuth } from "../../../services/api";
import { useAuthGuard } from "../../../services/useAuthGuard";

export default function AdminDashboard() {
  useAuthGuard("admin");
  const [stats, setStats] = useState(null);
  const [yearly, setYearly] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiRequestAuth("/api/admin/dashboard");
        setStats(data);
        const year = new Date().getFullYear();
        const y = await apiRequestAuth(`/api/admin/reports/yearly?year=${year}`);
        setYearly(y);
      } catch (err) {
        if (err.status === 401 || err.status === 403) return;
        setError("Failed to load stats");
      }
    }
    load();
  }, []);

  return (
    <main className="max-w-5xl mx-auto p-8">
      <AdminNav />
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {error ? <p className="text-red-600 text-sm mt-2">{error}</p> : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="border rounded p-4">Total Flats: {stats ? stats.totalFlats : "--"}</div>
        <div className="border rounded p-4">Total Collected: ₹{stats ? stats.totalCollected : "--"}</div>
        <div className="border rounded p-4">Pending Payments: {stats ? stats.pendingPayments : "--"}</div>
      </div>

      <div className="mt-8 border rounded">
        <h2 className="text-lg font-semibold p-4">Pending Payments (Latest 10)</h2>
        <table className="w-full text-sm">
          <thead className="bg-neutral-100">
            <tr>
              <th className="text-left p-2">Flat</th>
              <th className="text-left p-2">Owner</th>
              <th className="text-left p-2">Month</th>
              <th className="text-left p-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {stats?.pendingList?.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.flat_number}</td>
                <td className="p-2">{p.owner_name}</td>
                <td className="p-2">{p.month}/{p.year}</td>
                <td className="p-2">₹{p.amount}</td>
              </tr>
            ))}
            {stats && stats.pendingList && stats.pendingList.length === 0 ? (
              <tr><td className="p-3 text-neutral-500" colSpan="4">No pending payments</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="mt-8 border rounded">
        <h2 className="text-lg font-semibold p-4">Recent Payments (Latest 10)</h2>
        <table className="w-full text-sm">
          <thead className="bg-neutral-100">
            <tr>
              <th className="text-left p-2">Flat</th>
              <th className="text-left p-2">Month</th>
              <th className="text-left p-2">Amount</th>
              <th className="text-left p-2">Mode</th>
              <th className="text-left p-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {stats?.recentPayments?.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.flat_number}</td>
                <td className="p-2">{p.month}/{p.year}</td>
                <td className="p-2">₹{p.amount}</td>
                <td className="p-2">{p.payment_mode}</td>
                <td className="p-2">{String(p.created_at).slice(0, 10)}</td>
              </tr>
            ))}
            {stats && stats.recentPayments && stats.recentPayments.length === 0 ? (
              <tr><td className="p-3 text-neutral-500" colSpan="5">No payments</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="mt-8 border rounded p-4">
        <h2 className="text-lg font-semibold">Monthly Collections</h2>
        <div className="mt-4 space-y-2">
          {yearly.map((row) => (
            <div key={row.month} className="flex items-center gap-3">
              <div className="w-10 text-sm">{row.month}</div>
              <div className="h-3 bg-emerald-500" style={{ width: `${Math.min(300, Number(row.total_collected || 0) / 10)}px` }}></div>
              <div className="text-sm">₹{row.total_collected}</div>
            </div>
          ))}
          {yearly.length === 0 ? <p className="text-neutral-500 text-sm">No data</p> : null}
        </div>
      </div>
    </main>
  );
}
