"use client";

import { useEffect, useState } from "react";
import AdminNav from "../../../components/AdminNav";
import { apiRequestAuth } from "../../../services/api";
import { useAuthGuard } from "../../../services/useAuthGuard";

const emptyForm = { flat_type: "", monthly_amount: "", effective_from: "" };

export default function AdminSubscriptions() {
  useAuthGuard("admin");
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  async function loadPlans() {
    try {
      const data = await apiRequestAuth("/api/admin/subscriptions");
      setPlans(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) return;
      setError("Failed to load plans");
    }
  }

  useEffect(() => {
    loadPlans();
  }, []);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await apiRequestAuth("/api/admin/subscriptions", {
        method: "POST",
        body: JSON.stringify({
          flat_type: form.flat_type,
          monthly_amount: Number(form.monthly_amount),
          effective_from: form.effective_from
        })
      });
      setForm(emptyForm);
      await loadPlans();
    } catch (err) {
      setError("Failed to save plan");
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-8">
      <AdminNav />
      <h1 className="text-2xl font-semibold">Subscription Plans</h1>

      <form onSubmit={onSubmit} className="mt-6 grid gap-3 sm:grid-cols-3">
        <input className="border rounded px-3 py-2" name="flat_type" placeholder="Flat Type (2BHK)" value={form.flat_type} onChange={onChange} />
        <input className="border rounded px-3 py-2" name="monthly_amount" placeholder="Monthly Amount" value={form.monthly_amount} onChange={onChange} />
        <input className="border rounded px-3 py-2" type="date" name="effective_from" value={form.effective_from} onChange={onChange} />
        <button className="bg-blue-600 text-white rounded px-4 py-2">Add / Update</button>
      </form>
      {error ? <p className="text-red-600 text-sm mt-2">{error}</p> : null}

      <div className="mt-6 border rounded">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100">
            <tr>
              <th className="text-left p-2">Flat Type</th>
              <th className="text-left p-2">Amount</th>
              <th className="text-left p-2">Effective From</th>
              <th className="text-left p-2">Effective To</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.flat_type}</td>
                <td className="p-2">₹{p.monthly_amount}</td>
                <td className="p-2">{String(p.effective_from).slice(0, 10)}</td>
                <td className="p-2">{p.effective_to ? String(p.effective_to).slice(0, 10) : "-"}</td>
              </tr>
            ))}
            {plans.length === 0 ? (
              <tr><td className="p-3 text-neutral-500" colSpan="4">No plans</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}
