"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveMark } from "@/server/mark-actions";
import { MARK_STATUSES, statusLabel } from "@/lib/marks";
import type { FormState, PersonOption } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name on the clearance card
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open your field"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={12} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send to the desk"}
      </button>
    </form>
  );
}

export function MarkForm({
  people,
  chooseOwner,
  defaults,
}: {
  people: PersonOption[];
  chooseOwner: boolean;
  defaults?: {
    id: string;
    activityName: string;
    clinicName: string;
    day: string;
    contextNote: string;
    status: string;
    ownerId: string;
  };
}) {
  const [state, action, pending] = useActionState(saveMark, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {defaults?.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
      <label>
        Activity name
        <input name="activityName" required minLength={2} maxLength={120} defaultValue={defaults?.activityName} />
      </label>
      <label>
        Clinic that wrote the date
        <input name="clinicName" required minLength={2} maxLength={120} defaultValue={defaults?.clinicName} />
      </label>
      <label>
        Clearance date
        <input name="day" type="date" required defaultValue={defaults?.day} />
      </label>
      <label>
        Where this date sits
        <textarea name="contextNote" maxLength={2000} defaultValue={defaults?.contextNote} />
      </label>
      <label>
        Status
        <select name="status" defaultValue={defaults?.status || "open"}>
          {MARK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabel(status)}
            </option>
          ))}
        </select>
      </label>
      {chooseOwner ? (
        <label>
          Person
          <select name="ownerId" defaultValue={defaults?.ownerId || people[0]?.id}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="ownerId" value={defaults?.ownerId || ""} />
      )}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save clearance date"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  dayNotices,
}: {
  name: string;
  phone: string;
  address: string;
  dayNotices: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} defaultValue={name} />
      </label>
      <label>
        Phone
        <input name="phone" maxLength={40} defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" maxLength={180} defaultValue={address} />
      </label>
      <label className="check-row">
        <input type="checkbox" name="dayNotices" defaultChecked={dayNotices} />
        <span>Write a notice when CLEAR_DAY files a sentence for me.</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}

export function UserForm({
  roles,
  lockRole,
  defaults,
}: {
  roles: Array<{ id: string; name: string }>;
  lockRole: boolean;
  defaults?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    dayNotices: boolean;
  };
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {defaults?.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} defaultValue={defaults?.name} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={defaults?.email} />
      </label>
      <label>
        Phone
        <input name="phone" maxLength={40} defaultValue={defaults?.phone} />
      </label>
      <label>
        Address
        <input name="address" maxLength={180} defaultValue={defaults?.address} />
      </label>
      <label>
        Role
        <select name="roleId" defaultValue={defaults?.roleId || roles[0]?.id} disabled={lockRole && Boolean(defaults?.id)}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      {lockRole && defaults?.id ? <input type="hidden" name="roleId" value={defaults.roleId} /> : null}
      <label>
        {defaults?.id ? "Replacement password (optional)" : "Password"}
        <input name="password" type="password" minLength={defaults?.id ? undefined : 8} maxLength={72} />
      </label>
      <label className="check-row">
        <input type="checkbox" name="active" defaultChecked={defaults?.active ?? true} />
        <span>Account is active</span>
      </label>
      <label className="check-row">
        <input type="checkbox" name="dayNotices" defaultChecked={defaults?.dayNotices ?? true} />
        <span>Clearance notices are on</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  defaults,
}: {
  defaults?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {defaults?.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
      <label>
        Title
        <input name="title" required minLength={4} maxLength={140} defaultValue={defaults?.title} />
      </label>
      <label>
        Slug
        <input name="slug" maxLength={80} defaultValue={defaults?.slug} placeholder="leave blank to build from the title" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" required minLength={12} maxLength={280} defaultValue={defaults?.excerpt} />
      </label>
      <label>
        Article
        <textarea name="content" required minLength={40} maxLength={12000} defaultValue={defaults?.content} />
      </label>
      <label>
        Author name
        <input name="authorName" maxLength={80} defaultValue={defaults?.authorName || "Return Day"} />
      </label>
      <label className="check-row">
        <input type="checkbox" name="published" defaultChecked={defaults?.published ?? true} />
        <span>Published on the public journal</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
