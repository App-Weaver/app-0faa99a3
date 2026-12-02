import "server-only";
import { sql } from "./db";

export type Schedule = { id: number; time: string; days: number[] };
export type Medicine = {
  id: number;
  name: string;
  dosage: string;
  instructions: string;
  schedules: Schedule[];
};
export type MedicineInput = {
  name: string;
  dosage: string;
  instructions: string;
  times: string[];
  days: number[];
};
export type TodayDose = {
  scheduleId: number;
  medicineId: number;
  name: string;
  dosage: string;
  instructions: string;
  time: string;
  taken: boolean;
};

type Row = Record<string, unknown>;

function toSchedule(r: Row): Schedule {
  return {
    id: Number(r.schedule_id),
    time: String(r.time_of_day).slice(0, 5),
    days: (r.days_of_week as number[]).map(Number),
  };
}

export async function listMedicines(userId: string): Promise<Medicine[]> {
  const rows = (await sql()`
    SELECT m.id, m.name, m.dosage, m.instructions,
           s.id AS schedule_id, s.time_of_day, s.days_of_week
    FROM medicines m
    LEFT JOIN medicine_schedules s ON s.medicine_id = m.id
    WHERE m.user_id = ${userId}
    ORDER BY m.name, m.id, s.time_of_day
  `) as Row[];
  const map = new Map<number, Medicine>();
  for (const r of rows) {
    const id = Number(r.id);
    let med = map.get(id);
    if (!med) {
      med = {
        id,
        name: String(r.name),
        dosage: String(r.dosage),
        instructions: String(r.instructions),
        schedules: [],
      };
      map.set(id, med);
    }
    if (r.schedule_id !== null) med.schedules.push(toSchedule(r));
  }
  return [...map.values()];
}

export async function getMedicine(userId: string, id: number): Promise<Medicine | null> {
  const meds = await listMedicines(userId);
  return meds.find((m) => m.id === id) ?? null;
}

export async function createMedicine(userId: string, input: MedicineInput) {
  const [row] = (await sql()`
    INSERT INTO medicines (user_id, name, dosage, instructions)
    VALUES (${userId}, ${input.name}, ${input.dosage}, ${input.instructions})
    RETURNING id
  `) as Row[];
  const id = Number(row.id);
  await syncSchedules(id, input);
  return id;
}

export async function updateMedicine(userId: string, id: number, input: MedicineInput) {
  const rows = (await sql()`
    UPDATE medicines
    SET name = ${input.name}, dosage = ${input.dosage}, instructions = ${input.instructions}
    WHERE id = ${id} AND user_id = ${userId}
    RETURNING id
  `) as Row[];
  if (rows.length === 0) return false;
  await syncSchedules(id, input);
  return true;
}

async function syncSchedules(medicineId: number, input: MedicineInput) {
  const db = sql();
  const times = [...new Set(input.times)];
  await db`
    DELETE FROM medicine_schedules
    WHERE medicine_id = ${medicineId}
      AND NOT (to_char(time_of_day, 'HH24:MI') = ANY(${times}::text[]))
  `;
  await db`
    UPDATE medicine_schedules SET days_of_week = ${input.days}::smallint[]
    WHERE medicine_id = ${medicineId}
  `;
  await db`
    INSERT INTO medicine_schedules (medicine_id, time_of_day, days_of_week)
    SELECT ${medicineId}, t::time, ${input.days}::smallint[]
    FROM unnest(${times}::text[]) AS t
    WHERE NOT EXISTS (
      SELECT 1 FROM medicine_schedules s
      WHERE s.medicine_id = ${medicineId} AND to_char(s.time_of_day, 'HH24:MI') = t
    )
  `;
}

export async function deleteMedicine(userId: string, id: number) {
  await sql()`DELETE FROM medicines WHERE id = ${id} AND user_id = ${userId}`;
}

export async function listTodayDoses(userId: string, date: string, weekday: number): Promise<TodayDose[]> {
  const rows = (await sql()`
    SELECT s.id AS schedule_id, m.id AS medicine_id, m.name, m.dosage, m.instructions,
           s.time_of_day, (l.id IS NOT NULL) AS taken
    FROM medicine_schedules s
    JOIN medicines m ON m.id = s.medicine_id
    LEFT JOIN dose_logs l ON l.schedule_id = s.id AND l.dose_date = ${date}::date
    WHERE m.user_id = ${userId} AND ${weekday}::smallint = ANY(s.days_of_week)
    ORDER BY s.time_of_day, m.name
  `) as Row[];
  return rows.map((r) => ({
    scheduleId: Number(r.schedule_id),
    medicineId: Number(r.medicine_id),
    name: String(r.name),
    dosage: String(r.dosage),
    instructions: String(r.instructions),
    time: String(r.time_of_day).slice(0, 5),
    taken: Boolean(r.taken),
  }));
}

export async function setDoseTaken(userId: string, scheduleId: number, date: string, taken: boolean) {
  const db = sql();
  if (taken) {
    await db`
      INSERT INTO dose_logs (schedule_id, dose_date)
      SELECT s.id, ${date}::date
      FROM medicine_schedules s JOIN medicines m ON m.id = s.medicine_id
      WHERE s.id = ${scheduleId} AND m.user_id = ${userId}
      ON CONFLICT (schedule_id, dose_date) DO NOTHING
    `;
  } else {
    await db`
      DELETE FROM dose_logs l
      USING medicine_schedules s, medicines m
      WHERE l.schedule_id = s.id AND s.medicine_id = m.id
        AND l.schedule_id = ${scheduleId} AND l.dose_date = ${date}::date
        AND m.user_id = ${userId}
    `;
  }
}
