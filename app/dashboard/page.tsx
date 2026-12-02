import Link from "next/link";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { listTodayDoses } from "@/lib/medicines";
import { formatTime, resolveTimeZone, todayIn } from "@/lib/time";
import { toggleDoseAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const user = await requireUser();
  const tz = resolveTimeZone((await cookies()).get("tz")?.value);
  const { date, weekday } = todayIn(tz);
  const doses = await listTodayDoses(user.id, date, weekday);
  const takenCount = doses.filter((d) => d.taken).length;
  const label = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Today</h1>
          <p className="muted">{label}</p>
        </div>
        {doses.length > 0 && (
          <div className="progress">
            <strong>{takenCount}/{doses.length}</strong> <span className="muted">doses taken</span>
          </div>
        )}
      </div>

      {doses.length === 0 ? (
        <div className="card empty">
          <p>No doses scheduled for today.</p>
          <Link href="/dashboard/medicines/new" className="btn primary">Add a medicine</Link>
        </div>
      ) : (
        <ul className="list">
          {doses.map((d) => (
            <li key={d.scheduleId} className={`card dose ${d.taken ? "taken" : ""}`}>
              <div className="dose-time">{formatTime(d.time)}</div>
              <div className="dose-info">
                <strong>{d.name}</strong>
                {d.dosage && <span className="muted"> · {d.dosage}</span>}
                {d.instructions && <p className="muted small">{d.instructions}</p>}
              </div>
              <form action={toggleDoseAction}>
                <input type="hidden" name="scheduleId" value={d.scheduleId} />
                <input type="hidden" name="taken" value={String(!d.taken)} />
                <button type="submit" className={`btn ${d.taken ? "" : "primary"}`}>
                  {d.taken ? "✓ Taken (undo)" : "Mark taken"}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
