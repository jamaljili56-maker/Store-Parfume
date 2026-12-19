import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center gap-5 py-24 text-center">
      <span className="gold-text font-display text-8xl">404</span>
      <h1 className="font-display text-4xl text-champagne">This page has drifted away</h1>
      <p className="max-w-md text-mist">The fragrance or page you are looking for does not exist. Explore the collection instead.</p>
      <div className="flex gap-3">
        <Link href="/en/shop" className="btn btn-gold">Shop all fragrances</Link>
        <Link href="/en" className="btn btn-outline">Home</Link>
      </div>
    </section>
  );
}
