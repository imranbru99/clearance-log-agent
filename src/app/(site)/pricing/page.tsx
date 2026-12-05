import { featuresOf } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="page">
      <div className="wrap stack">
        <header>
          <p className="kicker">Pricing</p>
          <h1>Install prices, listed for the desk.</h1>
          <p className="lede">
            These rows describe how a clinic might license Return Day. This site has no checkout. Ask the install admin to open an account.
          </p>
        </header>
        <div className="grid-3">
          {plans.map((plan) => (
            <article className="card" key={plan.id} style={plan.highlighted ? { outline: "3px solid var(--lime)" } : undefined}>
              <p className="kicker">{plan.period}</p>
              <h2>{plan.name}</h2>
              <b>{plan.price}</b>
              <p>{plan.description}</p>
              <ul>
                {featuresOf(plan.features).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
