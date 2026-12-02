import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getMedicine } from "@/lib/medicines";
import { deleteMedicineAction, updateMedicineAction } from "../../actions";
import MedicineForm from "../MedicineForm";

export const dynamic = "force-dynamic";

export default async function EditMedicinePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const med = await getMedicine(user.id, id);
  if (!med) notFound();

  return (
    <section>
      <h1>Edit {med.name}</h1>
      <MedicineForm
        action={updateMedicineAction}
        submitLabel="Save changes"
        initial={{
          id: med.id,
          name: med.name,
          dosage: med.dosage,
          instructions: med.instructions,
          times: med.schedules.map((s) => s.time),
          days: med.schedules[0]?.days ?? [0, 1, 2, 3, 4, 5, 6],
        }}
      />
      <form action={deleteMedicineAction} className="danger-zone">
        <input type="hidden" name="id" value={med.id} />
        <button type="submit" className="btn danger">Delete medicine</button>
      </form>
    </section>
  );
}
