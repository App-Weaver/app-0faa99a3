import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listMedicines } from "@/lib/medicines";
import { formatDays, formatTime } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function MedicinesPage() {
  const user = await requireUser();
  const medicines = await listMedicines(user.id);

  return (
    <section>
      <div className="page-head">
        <h1>My medicines</h1>
      </div>
      {medicines.length === 0 ? (
        <div className="card empty">
          <p>You haven&apos;t added any medicines yet.</p>
          <Link href="/dashboard/medicines/new" className="btn primary">Add your first medicine</Link>
        </div>
      ) : (
        <ul className="list">
          {medicines.map((m) => (
            <li key={m.id} className="card med">
              <div>
                <strong>{m.name}</strong>
                {m.dosage && <span className="muted"> · {m.dosage}</span>}
                {m.instructions && <p className="muted small">{m.instructions}</p>}
                <div className="chips">
                  {m.schedules.map((s) => (
                    <span key={s.id} className="chip">{formatTime(s.time)}</span>
                  ))}
                  {m.schedules[0] && <span className="muted small">{formatDays(m.schedules[0].days)}</span>}
                </div>
              </div>
              <Link href={`/dashboard/medicines/${m.id}`} className="btn">Edit</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
