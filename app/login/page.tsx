/** Renders the shared authentication form in login mode. */
import { AuthForm } from "@/features/auth/AuthForm";

export const metadata = { title: "Log in" };

export default function Login() {
  return <AuthForm />;
}
