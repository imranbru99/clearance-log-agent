import Link from "next/link";
import { markWhere } from "@/lib/access";
import { addDays, isoDate, startOfDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Board" };

export default async function BoardPage() {
  const user = await requireUser();
  const today = startOfDay(new Date());
  const start = addDays(today, -3);
  const days = Array.from({ length: 21 }, (_, index) => addDays(start, index));
  const marks = await prisma.returnMark.findMany({
    where: { ...markWhere(user), clearanceOn: { gte: start, lt: addDays(start, 21) } },
    orderBy: { activityName: "asc" },
  });
  const byDay = new Map<string, typeof marks>();
  for (const mark of marks) {
    const key = isoDate(mark.clearanceOn);
    const list = byDay.get(key) || [];
    list.push(mark);
    byDay.set(key, list);
  }
  return (
    <div className="stack">
      <header>
        <p className="kicker">Board</p>
        <h1>Twenty-one days around today</h1>
        <p className="lede">Each lime chip is a clinic date. Open the card to read the filed sentence.</p>
      </header>
      <ol className="day-board">
        {days.map((day) => {
          const key = isoDate(day);
          const items = byDay.get(key) || [];
          const isToday = isoDate(today) === key;
          return (
            <li key={key} className={`${items.length ? "has-mark" : ""} ${isToday ? "is-today" : ""}`.trim()}>
              <span>{day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
              <span>
                {items.map((mark) => (
                  <Link key={mark.id} className="chip" href={`/desk/marks/${mark.id}`}>
                    {mark.activityName}
                  </Link>
                ))}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
