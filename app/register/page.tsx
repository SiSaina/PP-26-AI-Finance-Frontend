/** Renders the shared authentication form in registration mode. */
import { AuthForm } from "@/features/auth/AuthForm";

export const metadata = { title: "Register" };

export default function Register() {
  return <AuthForm register />;
}
