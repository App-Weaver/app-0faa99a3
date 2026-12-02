import { requireUser } from "@/lib/auth";
import { createMedicineAction } from "../../actions";
import MedicineForm from "../MedicineForm";

export const dynamic = "force-dynamic";

export default async function NewMedicinePage() {
  await requireUser();
  return (
    <section>
      <h1>Add medicine</h1>
      <MedicineForm action={createMedicineAction} submitLabel="Save medicine" />
    </section>
  );
}
