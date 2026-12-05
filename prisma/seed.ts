import bcrypt from "bcryptjs";
import { ARRIVED_LINE, WAIT_LINE } from "../src/lib/copy";
import { addDays } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.returnMark.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const byKey = new Map(permissionRows.map((row) => [row.key, row.id]));
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Return Day install, including roles, account deletion, and the dayEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Desk access for clearance dates, content, and the CLEAR_DAY queue. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Stores personal activity names and the clearance dates a clinic wrote.",
    },
  });

  async function link(roleId: string, keys: string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: byKey.get(key)! })),
    });
  }

  await link(
    adminRole.id,
    permissionRows.map((row) => row.key),
  );
  await link(
    staffRole.id,
    permissionRows.map((row) => row.key).filter((key) => !excluded.has(key)),
  );
  await link(
    userRole.id,
    permissionRows.map((row) => row.key).filter((key) => userKeys.has(key)),
  );

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@returnday.test",
      name: "Return Day Admin",
      passwordHash: adminHash,
      roleId: adminRole.id,
      phone: "",
      address: "Return Day install",
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@returnday.test",
      name: "Return Day Staff",
      passwordHash: staffHash,
      roleId: staffRole.id,
      phone: "",
      address: "Clinic desk",
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@returnday.test",
      name: "Return Day Member",
      passwordHash: userHash,
      roleId: userRole.id,
      phone: "",
      address: "Member field",
      dayNotices: true,
    },
  });

  const today = new Date();
  const ahead = addDays(today, 6);
  const yesterday = addDays(today, -1);

  const future = await prisma.returnMark.create({
    data: {
      userId: member.id,
      activityName: "Front-desk shifts",
      clinicName: "North Dock Clinic",
      clearanceOn: ahead,
      contextNote: "North Dock Clinic wrote this date for returning to front-desk shifts.",
      status: "open",
      phase: "open",
    },
  });
  const past = await prisma.returnMark.create({
    data: {
      userId: member.id,
      activityName: "School-run driving",
      clinicName: "North Dock Clinic",
      clearanceOn: yesterday,
      contextNote: "North Dock Clinic wrote this date for returning to school-run driving.",
      status: "open",
      phase: "open",
    },
  });

  await prisma.job.createMany({
    data: [
      {
        type: "CLEAR_DAY",
        payload: JSON.stringify({ markId: future.id }),
        status: "pending",
        runAt: new Date(),
        createdById: admin.id,
      },
      {
        type: "CLEAR_DAY",
        payload: JSON.stringify({ markId: past.id }),
        status: "pending",
        runAt: new Date(),
        createdById: admin.id,
      },
    ],
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Return Day" },
      { key: "supportEmail", value: "hello@returnday.test" },
      { key: "dayEnabled", value: "true" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "what-a-clearance-date-is-for",
        title: "What a clearance date is for",
        excerpt: "A clearance date is the calendar day a clinic wrote next to an activity name. Return Day stores that pair and leaves the decision with the clinician.",
        authorName: "Return Day desk",
        published: true,
        content: article([
          "A clinic sometimes writes a date on a card and names the activity that date belongs to. The date might cover a return to front-desk shifts, a return to driving a school run, or a return to a rehearsal. The useful record is the name plus the date, kept together so neither is rewritten from memory.",
          "Return Day is that record. You type the activity name, the clinic name, and the date they wrote. The card does not invent an earlier day or a later day. If the letter and the card disagree, the letter from the clinic wins and the card should be edited to match it.",
          "The software then waits for the CLEAR_DAY job. That job counts whole days from today to the stored date. It does not score effort, and it does not list tasks. It files one sentence so the field shows whether the date is still ahead or has been reached.",
          "When the date is reached, the sentence asks you to confirm with your clinician before you start. That sentence is the product speaking plainly. The install does not clear you. The clinician does.",
        ]),
      },
      {
        slug: "how-whole-days-are-counted",
        title: "How whole days are counted",
        excerpt: "CLEAR_DAY counts local midnights between today and the clinic date. Six days ahead is 6. Yesterday is -1. Today is 0, and 0 files the arrival sentence.",
        authorName: "Return Day desk",
        published: true,
        content: article([
          "Whole days ignore the hour on the clock. A clinic date stored for a Tuesday is still that Tuesday at one minute past midnight and at eleven at night. The count changes when the local calendar changes, not when a shift ends.",
          "If today is the 5th and the clinic wrote the 11th, the count is 6. If the clinic wrote yesterday, the count is -1. If the clinic wrote today, the count is 0. Positive counts are still ahead. Zero and negative counts mean the date your clinic wrote has arrived.",
          "The job writes the integer onto the mark along with the sentence and the time of filing. Run it again after midnight and the integer moves. When a waiting card crosses onto the clinic date, the sentence changes.",
          "dayEnabled is the switch for filing. Leave it on when the desk should write sentences. Turn it off when dates should stay stored without a new sentence. Paused and closed marks are skipped even when the flag is on.",
        ]),
      },
      {
        slug: "when-the-clinic-date-arrives",
        title: "When the clinic date arrives",
        excerpt: "On the clinic date, and on every day after it, CLEAR_DAY files one sentence: confirm with your clinician before you start.",
        authorName: "Return Day desk",
        published: true,
        content: article([
          "The morning of the clinic date is not a starting whistle. It is the day the stored date and today share a calendar square. CLEAR_DAY files the arrival sentence and keeps the activity name on the card so you can see what the date was about.",
          "Read the clinic name on the same card. That is the desk that wrote the date. If you need to confirm, that name tells you who to call. The notice list repeats the sentence when notices are turned on for the account.",
          "A date that passed yesterday uses the same arrival sentence. The whole-day count shows how many midnights have gone by, so a coordinator can see a card that is one day past without guessing.",
          "If the activity should no longer be counted, close the mark. Closing keeps the history and tells the next job run to leave the sentence as it stands. Reopen the mark only when the clinic date should be counted again.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "North Dock coordinator",
        role: "Clinic desk",
        quote: "We keep the activity name beside the date the clinic already wrote, then let the job file the sentence.",
        sortOrder: 1,
      },
      {
        name: "Harbour practice manager",
        role: "Group desk",
        quote: "Staff can review the queue. Role changes and account deletion stay with the admin, and the server refuses the rest.",
        sortOrder: 2,
      },
      {
        name: "Member field",
        role: "Sample member",
        quote: "I can see whether the clinic date is still ahead or has arrived, and the stamp shows the day in lime.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Ward desk",
        price: "Included",
        period: "this install",
        description: "One coordinator field for activity names and clinic dates.",
        features: "One admin\nMember accounts\nCLEAR_DAY on this machine\nCSV for your own dates",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Clinic field",
        price: "£480",
        period: "year",
        description: "A shared field for a clinic that records clearance dates for several people.",
        features: "Staff desk\nAudit log\nJournal\nFull CSV\ndayEnabled switch",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Group practice",
        price: "£960",
        period: "year",
        description: "Several clinics on one install, each date still carrying the clinic name that wrote it.",
        features: "Multiple clinic names\nRole review\nQuote and price rows\nMedia path register\nJob sweep",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Lime date stamp",
        path: "/brand/lime-stamp.svg",
        mime: "image/svg+xml",
        note: "Lime stamp used on navy clearance cards. Path only. This desk does not upload files.",
      },
      {
        name: "Navy field mark",
        path: "/brand/navy-field.svg",
        mime: "image/svg+xml",
        note: "Navy field used behind the public hero and the admin band.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "North Dock coordinator",
      email: "desk@northdock.example",
      subject: "Where the seed dates sit",
      message: "Please confirm the sample field shows front-desk shifts six days ahead and school-run driving dated yesterday.",
      userId: admin.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.install",
      entity: "Setting",
      detail: "Seeded Return Day with dayEnabled on and two open clearance dates.",
    },
  });

  const summary = await processDueJobs();
  const marks = await prisma.returnMark.findMany({ orderBy: { activityName: "asc" } });
  const lines = new Set(marks.map((mark) => mark.filedLine));
  if (!lines.has(WAIT_LINE) || !lines.has(ARRIVED_LINE)) {
    throw new Error("Seed did not file both clearance sentences.");
  }
  const shifts = marks.find((mark) => mark.activityName === "Front-desk shifts");
  const driving = marks.find((mark) => mark.activityName === "School-run driving");
  if (shifts?.wholeDays !== 6) {
    throw new Error(`Front-desk shifts counted ${shifts?.wholeDays}, expected 6.`);
  }
  if (driving?.wholeDays !== -1) {
    throw new Error(`School-run driving counted ${driving?.wholeDays}, expected -1.`);
  }

  console.log(WAIT_LINE);
  console.log(ARRIVED_LINE);
  console.log(`Front-desk shifts: ${shifts.wholeDays} whole days, phase ${shifts.phase}.`);
  console.log(`School-run driving: ${driving.wholeDays} whole days, phase ${driving.phase}.`);
  console.log(
    `Jobs processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}, deferred ${summary.deferred}.`,
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
