"use client";

import { useState } from "react";
import AdminNav from "../../../components/AdminNav";
import { apiRequestAuth } from "../../../services/api";
import { useAuthGuard } from "../../../services/useAuthGuard";

export default function AdminPaymentEntry() {
  useAuthGuard("admin");
  const [form, setForm] = useState({ flat_id: "", month: "", year: "", amount: "", payment_mode: "CASH" });
  const [message, setMessage] = useState("");

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMessage("");
    try {
      await apiRequestAuth("/api/admin/payment-entry", {
        method: "POST",
        body: JSON.stringify({
          flat_id: Number(form.flat_id),
          month: Number(form.month),
          year: Number(form.year),
          amount: Number(form.amount),
          payment_mode: form.payment_mode
        })
      });
      setMessage("Payment recorded");
      setForm({ flat_id: "", month: "", year: "", amount: "", payment_mode: "CASH" });
    } catch (err) {
      setMessage("Failed to record payment");
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-8">
      <AdminNav />
      <h1 className="text-2xl font-semibold">Manual Payment Entry</h1>

      <form onSubmit={onSubmit} className="mt-6 grid gap-3 sm:grid-cols-2">
        <input className="border rounded px-3 py-2" name="flat_id" placeholder="Flat ID" value={form.flat_id} onChange={onChange} />
        <input className="border rounded px-3 py-2" name="month" placeholder="Month (1-12)" value={form.month} onChange={onChange} />
        <input className="border rounded px-3 py-2" name="year" placeholder="Year (2026)" value={form.year} onChange={onChange} />
        <input className="border rounded px-3 py-2" name="amount" placeholder="Amount" value={form.amount} onChange={onChange} />
        <select className="border rounded px-3 py-2" name="payment_mode" value={form.payment_mode} onChange={onChange}>
          <option value="CASH">CASH</option>
          <option value="UPI">UPI</option>
          <option value="BANK">BANK</option>
        </select>
        <button className="bg-blue-600 text-white rounded px-4 py-2">Submit</button>
      </form>
      {message ? <p className="text-sm mt-2">{message}</p> : null}
    </main>
  );
}
