"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { FormState } from "../actions";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  initial?: {
    id: number;
    name: string;
    dosage: string;
    instructions: string;
    times: string[];
    days: number[];
  };
};

export default function MedicineForm({ action, submitLabel, initial }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [times, setTimes] = useState<string[]>(initial?.times.length ? initial.times : ["08:00"]);
  const initialDays = initial?.days ?? [0, 1, 2, 3, 4, 5, 6];

  return (
    <form action={formAction} className="form card">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <label>
        Medicine name
        <input name="name" required maxLength={120} defaultValue={initial?.name} placeholder="e.g. Ibuprofen" />
      </label>
      <label>
        Dosage
        <input name="dosage" maxLength={120} defaultValue={initial?.dosage} placeholder="e.g. 200 mg, 1 tablet" />
      </label>
      <label>
        Instructions
        <textarea name="instructions" maxLength={500} rows={2} defaultValue={initial?.instructions} placeholder="e.g. Take with food" />
      </label>

      <fieldset>
        <legend>Times to take</legend>
        {times.map((t, i) => (
          <div className="row" key={i}>
            <input
              type="time"
              name="times"
              required
              value={t}
              onChange={(e) => setTimes(times.map((x, j) => (j === i ? e.target.value : x)))}
            />
            {times.length > 1 && (
              <button type="button" className="btn ghost" onClick={() => setTimes(times.filter((_, j) => j !== i))}>
                Remove
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn" onClick={() => setTimes([...times, "12:00"])}>
          + Add time
        </button>
      </fieldset>

      <fieldset>
        <legend>Days</legend>
        <div className="days">
          {DAYS.map((d, i) => (
            <label key={d} className="day">
              <input type="checkbox" name="days" value={i} defaultChecked={initialDays.includes(i)} />
              {d}
            </label>
          ))}
        </div>
      </fieldset>

      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div className="row">
        <button type="submit" className="btn primary" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href="/dashboard/medicines" className="btn ghost">Cancel</Link>
      </div>
    </form>
  );
}
