import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Quotes</p>
        <h1>Sample notes on the public site</h1>
        <SavedNote flag={one(query.saved)} text="Quote saved." />
        <ErrorNote text={one(query.error) === "fields" ? "Enter a name and a quote of at least 12 characters." : ""} />
      </header>
      {rows.map((row) => (
        <form className="panel fields" key={row.id} action={saveTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <label>
            Name
            <input name="name" defaultValue={row.name} required />
          </label>
          <label>
            Role
            <input name="role" defaultValue={row.role} />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={row.quote} required />
          </label>
          <label>
            Sort
            <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
          </label>
          <label className="check-row">
            <input type="checkbox" name="published" defaultChecked={row.published} />
            <span>Published</span>
          </label>
          <div className="row-actions">
            <button className="btn" type="submit">
              Save quote
            </button>
          </div>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`del-${row.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {row.name}
          </button>
        </form>
      ))}
      <form className="panel fields" action={saveTestimonial}>
        <h2>Add a quote</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={rows.length + 1} />
        </label>
        <label className="check-row">
          <input type="checkbox" name="published" defaultChecked />
          <span>Published</span>
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
    </div>
  );
}
