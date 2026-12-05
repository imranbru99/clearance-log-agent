import { NextResponse } from "next/server";
import { isoDate } from "@/lib/dates";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  if (scope === "all" && !can(user, "export.marks") && !can(user, "marks.read.all")) {
    return new NextResponse("Not allowed", { status: 403 });
  }
  const where: Prisma.ReturnMarkWhereInput = scope === "all" ? {} : { userId: user.id };
  const rows = await prisma.returnMark.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: { clearanceOn: "asc" },
  });
  const csv = toCsv([
    ["activity", "clinic", "clearance_date", "whole_days", "phase", "status", "filed_sentence", "person", "email"],
    ...rows.map((row) => [
      row.activityName,
      row.clinicName,
      isoDate(row.clearanceOn),
      row.wholeDays ?? "",
      row.phase,
      row.status,
      row.filedLine,
      row.user.name,
      row.user.email,
    ]),
  ]);
  const filename = scope === "all" ? "return-day-all.csv" : "return-day.csv";
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
