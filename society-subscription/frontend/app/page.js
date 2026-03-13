export default function Home() {
  return (
    <main className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-semibold">Society Subscription Management</h1>
      <p className="mt-2 text-neutral-600">Choose a portal:</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <a className="rounded-xl border p-6 hover:bg-neutral-100" href="/admin/login">Admin Portal</a>
        <a className="rounded-xl border p-6 hover:bg-neutral-100" href="/login">User Portal</a>
      </div>
    </main>
  );
}
