import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/db";
import { markAllNoticesRead, markNoticeRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage() {
  const user = await requireUser();
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div className="stack">
      <header className="row-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <p className="kicker">Notices</p>
          <h1>Sentences sent to you</h1>
        </div>
        <form action={markAllNoticesRead}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      </header>
      {notices.length === 0 ? <p className="panel">No notices yet. A notice appears when CLEAR_DAY files a new sentence and notices are on.</p> : null}
      {notices.map((notice) => (
        <article className="panel" key={notice.id}>
          <p className="kicker">{formatWhen(notice.createdAt)}{notice.read ? " · Read" : " · New"}</p>
          <h2>{notice.title}</h2>
          <p>{notice.body}</p>
          {notice.read ? null : (
            <form action={markNoticeRead}>
              <input type="hidden" name="id" value={notice.id} />
              <button className="btn btn-ghost" type="submit">
                Mark read
              </button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
