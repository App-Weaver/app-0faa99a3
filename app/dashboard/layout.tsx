import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { signOutAction } from "../auth/actions";
import TzSync from "./TzSync";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <TzSync />
      <nav className="subnav">
        <div className="row">
          <Link href="/dashboard" className="btn ghost">Today</Link>
          <Link href="/dashboard/medicines" className="btn ghost">My medicines</Link>
          <Link href="/dashboard/medicines/new" className="btn primary">+ Add medicine</Link>
        </div>
        <form action={signOutAction} className="row">
          <span className="muted small">{user.email}</span>
          <button type="submit" className="btn ghost">Sign out</button>
        </form>
      </nav>
      {children}
    </>
  );
}
