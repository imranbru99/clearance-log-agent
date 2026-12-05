import Link from "next/link";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="page">
      <div className="wrap grid-2">
        <div className="prose">
          <p className="kicker">Register</p>
          <h1>Open a field for clinic dates.</h1>
          <p>A new account is a member. You can store activity names and the dates a clinic wrote. An admin assigns staff or admin roles later.</p>
          <p>
            Already registered? <Link href="/login">Sign in</Link>.
          </p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
