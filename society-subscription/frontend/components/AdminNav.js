export default function AdminNav() {
  return (
    <nav className="mb-6 flex flex-wrap gap-3 text-sm">
      <a className="text-blue-700" href="/admin/dashboard">Dashboard</a>
      <a className="text-blue-700" href="/admin/flats">Flats</a>
      <a className="text-blue-700" href="/admin/subscriptions">Subscriptions</a>
      <a className="text-blue-700" href="/admin/monthly-records">Monthly Records</a>
      <a className="text-blue-700" href="/admin/payment-entry">Payment Entry</a>
      <a className="text-blue-700" href="/admin/reports">Reports</a>
      <a className="text-blue-700" href="/admin/notifications">Notifications</a>
      <a className="text-blue-700" href="/admin/profile">Profile</a>
    </nav>
  );
}
