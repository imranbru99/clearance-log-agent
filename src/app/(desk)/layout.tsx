import { DeskShell } from "@/components/shells";
import { canReadMarks } from "@/lib/access";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/session";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!canReadMarks(user)) redirect("/forbidden");
  return (
    <DeskShell user={user}>
      <main id="main">{children}</main>
    </DeskShell>
  );
}
