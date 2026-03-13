"use client";

import { useEffect, useState } from "react";
import UserNav from "../../../components/UserNav";
import { apiRequestAuth } from "../../../services/api";
import { useAuthGuard } from "../../../services/useAuthGuard";

export default function SubscriptionDetail({ params }) {
  useAuthGuard("resident");
  const [record, setRecord] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [year, month] = params.month.split("-");
        const data = await apiRequestAuth("/api/user/subscriptions");
        const found = data.find((r) => String(r.year) === year && String(r.month).padStart(2, "0") === month);
        setRecord(found || null);
      } catch (err) {
        if (err.status === 401 || err.status === 403) return;
        setError("Failed to load subscription");
      }
    }
    load();
  }, [params.month]);

  return (
    <main className="max-w-5xl mx-auto p-8">
      <UserNav />
      <h1 className="text-2xl font-semibold">Subscription {params.month}</h1>
      {error ? <p className="text-red-600 text-sm mt-2">{error}</p> : null}

      <div className="mt-6 border rounded p-4">
        {record ? (
          <div className="space-y-1 text-sm">
            <p>Amount: ₹{record.amount}</p>
            <p>Status: {record.status}</p>
            <p>Payment Mode: {record.payment_mode_paid || record.payment_mode || "-"}</p>
            <p>Payment Date: {record.payment_created_at ? String(record.payment_created_at).slice(0, 10) : "-"}</p>
            <p>Transaction ID: {record.transaction_id || "-"}</p>
          </div>
        ) : (
          <p className="text-neutral-500">Record not found</p>
        )}
      </div>
    </main>
  );
}
