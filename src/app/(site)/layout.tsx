import { SiteFooter, SiteHeader } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([
    getSessionUser().catch(() => null),
    publicBrand().catch(() => ({ companyName: "Return Day", supportEmail: "hello@returnday.test" })),
  ]);
  return (
    <>
      <SiteHeader user={user} />
      <main id="main">{children}</main>
      <SiteFooter email={brand.supportEmail} />
    </>
  );
}
