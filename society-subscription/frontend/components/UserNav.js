export default function UserNav() {
  return (
    <nav className="mb-6 flex flex-wrap gap-3 text-sm">
      <a className="text-emerald-700" href="/dashboard">Dashboard</a>
      <a className="text-emerald-700" href="/subscriptions">Subscriptions</a>
      <a className="text-emerald-700" href="/pay-now">Pay Now</a>
      <a className="text-emerald-700" href="/profile">Profile</a>
    </nav>
  );
}
