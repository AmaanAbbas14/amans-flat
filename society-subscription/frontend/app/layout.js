import "./globals.css";

export const metadata = {
  title: "Society Subscription",
  description: "Society Subscription Management"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
