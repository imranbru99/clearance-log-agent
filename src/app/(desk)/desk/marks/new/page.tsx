import { redirect } from "next/navigation";
import { MarkForm } from "@/components/forms";
import { activePeople, canWriteAll, canWriteMarks } from "@/lib/access";
import { requireUser } from "@/server/session";

export const metadata = { title: "New clearance date" };

export default async function NewMarkPage() {
  const user = await requireUser();
  if (!canWriteMarks(user)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [];
  return (
    <div className="stack">
      <header>
        <p className="kicker">New mark</p>
        <h1>Write an activity and a clinic date</h1>
        <p className="lede">Saving an open mark queues CLEAR_DAY. The sentence is filed when the job runs.</p>
      </header>
      <MarkForm people={people} chooseOwner={canWriteAll(user)} defaults={{ id: "", activityName: "", clinicName: "", day: "", contextNote: "", status: "open", ownerId: user.id }} />
    </div>
  );
}
