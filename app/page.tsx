import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <section className="hero">
      <h1>Never miss a dose.</h1>
      <p className="muted">
        Add your medicines, set when to take them, and check off each dose as you go.
      </p>
      <div className="row">
        <Link href="/auth/sign-up" className="btn primary">Get started</Link>
        <Link href="/auth/sign-in" className="btn">Sign in</Link>
      </div>
    </section>
  );
}
