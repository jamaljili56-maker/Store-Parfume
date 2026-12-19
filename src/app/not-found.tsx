import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body style={{ background: "#080706", color: "#f3e8d2", fontFamily: "Georgia, serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ color: "#c8a45c", letterSpacing: "0.3em", fontSize: 13 }}>NEBULA PARFUMS</p>
          <h1 style={{ fontSize: 42, margin: "16px 0 8px" }}>Page not found</h1>
          <p style={{ color: "#a89d8b", fontFamily: "sans-serif" }}>The page you are looking for does not exist.</p>
          <Link href="/en" style={{ display: "inline-block", marginTop: 20, padding: "12px 26px", borderRadius: 999, background: "#c8a45c", color: "#120d07", fontFamily: "sans-serif", textDecoration: "none", fontSize: 13 }}>
            Go to the store
          </Link>
        </div>
      </body>
    </html>
  );
}
