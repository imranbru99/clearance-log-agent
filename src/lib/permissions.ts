export const PERMISSIONS = [
  {
    key: "marks.read.own",
    name: "Read own returns",
    description: "View the signed-in person activity names, clearance dates, and filed sentences.",
  },
  {
    key: "marks.write.own",
    name: "Edit own returns",
    description: "Store and update the signed-in person activity names and clearance dates.",
  },
  {
    key: "marks.read.all",
    name: "Read every return",
    description: "View clearance dates for every person on this install.",
  },
  {
    key: "marks.write.all",
    name: "Edit every return",
    description: "Store and update clearance dates for any person. This does not change a role.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its clearance dates. Admins only. Staff cannot delete users.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot edit roles.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the CLEAR_DAY queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due CLEAR_DAY jobs and enqueue a clearance count.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the dayEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit price rows, sample quotes, and the media register.",
  },
  {
    key: "notices.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.marks",
    name: "Export every return",
    description: "Download a CSV of every person clearance dates.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["marks.read.own", "marks.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  if (user.role === "STAFF" && (permission === "users.delete" || permission === "roles.write")) return false;
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
