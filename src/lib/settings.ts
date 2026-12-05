import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function dayEnabled() {
  return (await getSetting("dayEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail] = await Promise.all([
    getSetting("companyName", "Return Day"),
    getSetting("supportEmail", "hello@returnday.test"),
  ]);
  return { companyName, supportEmail };
}
