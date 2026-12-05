import { writeAudit } from "@/lib/audit";
import { ARRIVED_LINE, sentenceForDays, WAIT_LINE } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { wholeDaysUntil } from "@/lib/dates";
import { formatDay } from "@/lib/format";
import { daysLabel } from "@/lib/marks";
import { dayEnabled } from "@/lib/settings";

type JobOutcome = { done: true; message: string } | { done: false; runAt: Date; message: string };

function parsePayload(payload: string) {
  try {
    const value = JSON.parse(payload) as { markId?: unknown; scope?: unknown };
    return {
      markId: typeof value.markId === "string" ? value.markId : "",
      scope: value.scope === "open" ? "open" : "",
    };
  } catch {
    return { markId: "", scope: "" };
  }
}

export async function clearMark(markId: string, actorId: string | null): Promise<JobOutcome> {
  const mark = await prisma.returnMark.findUnique({
    where: { id: markId },
    include: { user: true },
  });
  if (!mark) throw new Error("Return mark not found.");

  const days = wholeDaysUntil(mark.clearanceOn);
  const when = formatDay(mark.clearanceOn);

  if (mark.status === "closed") {
    return { done: true, message: `${mark.activityName} is closed. No sentence was filed.` };
  }
  if (mark.status === "paused") {
    return { done: true, message: `${mark.activityName} is paused. No sentence was filed.` };
  }

  const flag = await dayEnabled();
  if (!flag) {
    await prisma.returnMark.update({
      where: { id: mark.id },
      data: { phase: "held", wholeDays: days },
    });
    return {
      done: true,
      message: "dayEnabled is off. The clinic date stays stored. No sentence was filed.",
    };
  }

  const line = sentenceForDays(days);
  const phase = days > 0 ? "waiting" : "arrived";
  const changed = mark.filedLine !== line || mark.phase !== phase;

  await prisma.returnMark.update({
    where: { id: mark.id },
    data: {
      wholeDays: days,
      filedLine: line,
      filedAt: new Date(),
      phase,
    },
  });

  if (changed && mark.user.active && mark.user.dayNotices) {
    await prisma.notification.create({
      data: {
        userId: mark.userId,
        title: line,
        body: `${mark.activityName} · ${mark.clinicName} · ${when}. ${daysLabel(days)}`,
      },
    });
  }

  await writeAudit(
    actorId,
    "mark.file",
    "ReturnMark",
    mark.id,
    `${line} Whole days: ${days}. ${mark.activityName}.`,
  );

  return {
    done: true,
    message: `${line} ${mark.activityName} on ${when}. ${daysLabel(days)}.`,
  };
}

async function runOpenSweep(actorId: string | null): Promise<JobOutcome> {
  const rows = await prisma.returnMark.findMany({
    where: { status: "open" },
    select: { id: true },
    take: 50,
    orderBy: { clearanceOn: "asc" },
  });
  if (!rows.length) return { done: true, message: "No open clearance dates were waiting for a count." };
  const lines: string[] = [];
  for (const row of rows) {
    const outcome = await clearMark(row.id, actorId);
    lines.push(outcome.message);
  }
  return { done: true, message: lines.join("\n") };
}

async function runJob(type: string, payload: string, actorId: string | null): Promise<JobOutcome> {
  if (type !== "CLEAR_DAY") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parsePayload(payload);
  if (parsed.scope === "open") return runOpenSweep(actorId);
  if (!parsed.markId) throw new Error("CLEAR_DAY needs a markId.");
  return clearMark(parsed.markId, actorId);
}

export async function enqueueClearDay(markId: string, createdById: string, runAt = new Date()) {
  const pending = await prisma.job.findMany({
    where: { type: "CLEAR_DAY", status: "pending" },
    select: { id: true, payload: true },
  });
  const match = pending.find((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { markId?: string; scope?: string };
      return parsed.markId === markId && !parsed.scope;
    } catch {
      return false;
    }
  });
  if (match) {
    await prisma.job.update({ where: { id: match.id }, data: { runAt } });
    return { id: match.id, created: false };
  }
  const job = await prisma.job.create({
    data: {
      type: "CLEAR_DAY",
      payload: JSON.stringify({ markId }),
      status: "pending",
      runAt,
      createdById,
    },
  });
  return { id: job.id, created: true };
}

export async function enqueueOpenSweep(createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "CLEAR_DAY", status: "pending" },
    select: { id: true, payload: true },
  });
  const match = pending.find((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { scope?: string };
      return parsed.scope === "open";
    } catch {
      return false;
    }
  });
  if (match) return { id: match.id, created: false };
  const job = await prisma.job.create({
    data: {
      type: "CLEAR_DAY",
      payload: JSON.stringify({ scope: "open" }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
  return { id: job.id, created: true };
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0, deferred: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const outcome = await runJob(job.type, job.payload, job.createdById);
      if (!outcome.done) {
        await prisma.job.update({
          where: { id: job.id },
          data: {
            status: "pending",
            runAt: outcome.runAt,
            result: outcome.message.slice(0, 4000),
            lastError: "",
            attempts: { decrement: 1 },
          },
        });
        summary.deferred += 1;
        continue;
      }
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: outcome.message.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}

export { ARRIVED_LINE, WAIT_LINE };
