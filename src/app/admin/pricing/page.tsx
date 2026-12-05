import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Prices" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Prices</p>
        <h1>Listed install prices</h1>
        <p className="muted">These rows are descriptive. The site has no checkout.</p>
        <SavedNote flag={one(query.saved)} text="Price row saved." />
        <ErrorNote text={one(query.error) === "fields" ? "Enter a name and a price." : ""} />
      </header>
      {plans.map((plan) => (
        <form className="panel fields" key={plan.id} action={savePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <label>
            Name
            <input name="name" defaultValue={plan.name} required />
          </label>
          <label>
            Price
            <input name="price" defaultValue={plan.price} required />
          </label>
          <label>
            Period
            <input name="period" defaultValue={plan.period} />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={plan.description} />
          </label>
          <label>
            Features, one per line
            <textarea name="features" defaultValue={plan.features} />
          </label>
          <label>
            Sort
            <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
          </label>
          <label className="check-row">
            <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
            <span>Highlight on the pricing page</span>
          </label>
          <button className="btn" type="submit">
            Save price
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`del-${plan.id}`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {plan.name}
          </button>
        </form>
      ))}
      <form className="panel fields" action={savePlan}>
        <h2>Add a price row</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" required />
        </label>
        <label>
          Period
          <input name="period" defaultValue="year" />
        </label>
        <label>
          Description
          <textarea name="description" />
        </label>
        <label>
          Features, one per line
          <textarea name="features" />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={plans.length + 1} />
        </label>
        <label className="check-row">
          <input type="checkbox" name="highlighted" />
          <span>Highlight</span>
        </label>
        <button className="btn" type="submit">
          Add price
        </button>
      </form>
    </div>
  );
}
