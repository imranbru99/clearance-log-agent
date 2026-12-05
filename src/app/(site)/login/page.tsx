import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { safePath } from "@/lib/validators";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = safePath(query.next);
  return (
    <div className="page">
      <div className="wrap grid-2">
        <div className="prose">
          <p className="kicker">Sign in</p>
          <h1>Open the field you already have.</h1>
          <p>Use the email and password for this install. The session cookie is httpOnly and signed with HS256.</p>
          <p>
            New here? <Link href="/register">Open a field</Link>.
          </p>
        </div>
        <LoginForm next={next} />
      </div>
    </div>
  );
}
