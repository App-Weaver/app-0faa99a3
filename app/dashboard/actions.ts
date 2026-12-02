"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  createMedicine,
  deleteMedicine,
  setDoseTaken,
  updateMedicine,
  type MedicineInput,
} from "@/lib/medicines";
import { resolveTimeZone, todayIn } from "@/lib/time";

export type FormState = { error?: string };

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseMedicine(formData: FormData): MedicineInput | string {
  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v.trim() : "";
  };
  const name = str("name");
  if (!name) return "Medicine name is required.";
  if (name.length > 120) return "Medicine name is too long.";
  const dosage = str("dosage").slice(0, 120);
  const instructions = str("instructions").slice(0, 500);
  const times = formData
    .getAll("times")
    .filter((t): t is string => typeof t === "string" && t !== "");
  if (times.length === 0) return "Add at least one time.";
  if (times.length > 24) return "Too many times.";
  if (!times.every((t) => TIME_RE.test(t))) return "Invalid time.";
  const days = [...new Set(formData.getAll("days").map(Number))].filter(
    (d) => Number.isInteger(d) && d >= 0 && d <= 6
  );
  if (days.length === 0) return "Pick at least one day.";
  return { name, dosage, instructions, times, days };
}

export async function createMedicineAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const input = parseMedicine(formData);
  if (typeof input === "string") return { error: input };
  await createMedicine(user.id, input);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/medicines");
}

export async function updateMedicineAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return { error: "Invalid medicine." };
  const input = parseMedicine(formData);
  if (typeof input === "string") return { error: input };
  const ok = await updateMedicine(user.id, id, input);
  if (!ok) return { error: "Medicine not found." };
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/medicines");
}

export async function deleteMedicineAction(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) await deleteMedicine(user.id, id);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/medicines");
}

export async function toggleDoseAction(formData: FormData) {
  const user = await requireUser();
  const scheduleId = Number(formData.get("scheduleId"));
  const taken = formData.get("taken") === "true";
  if (!Number.isInteger(scheduleId)) return;
  const tz = resolveTimeZone((await cookies()).get("tz")?.value);
  const { date } = todayIn(tz);
  await setDoseTaken(user.id, scheduleId, date, taken);
  revalidatePath("/dashboard");
}
