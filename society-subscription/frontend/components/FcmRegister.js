"use client";

import { useState } from "react";
import { registerFcmToken } from "../services/fcm";
import { apiRequestAuth } from "../services/api";

export default function FcmRegister() {
  const [status, setStatus] = useState("");

  async function enable() {
    setStatus("");
    try {
      const token = await registerFcmToken();
      await apiRequestAuth("/api/user/notifications/token", {
        method: "POST",
        body: JSON.stringify({ token })
      });
      setStatus("Notifications enabled");
    } catch (err) {
      setStatus("Failed to enable notifications");
    }
  }

  return (
    <div className="border rounded p-3 mt-4">
      <button className="bg-emerald-600 text-white rounded px-3 py-2" onClick={enable}>Enable Notifications</button>
      {status ? <p className="text-sm mt-2">{status}</p> : null}
    </div>
  );
}
