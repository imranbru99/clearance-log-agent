import { SavedNote } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const query = await searchParams;
  const [user, brand] = await Promise.all([getSessionUser().catch(() => null), publicBrand()]);
  return (
    <div className="page">
      <div className="wrap grid-2">
        <div className="prose">
          <p className="kicker">Contact</p>
          <h1>Write to the install desk.</h1>
          <p>Messages stay in this install. The desk reads them in the admin list. Nothing is emailed from this form.</p>
          <p>
            Desk email on file: <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
          </p>
          <SavedNote flag={query.sent} text="The desk has your message." />
        </div>
        <ContactForm name={user?.name || ""} email={user?.email || ""} />
      </div>
    </div>
  );
}
