import { AdminShell } from "@/components/shells";
import { requireDesk } from "@/server/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  return (
    <AdminShell user={user}>
      <main id="main">{children}</main>
    </AdminShell>
  );
}
