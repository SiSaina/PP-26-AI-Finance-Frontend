/** Protects the Profile route and displays the user profile. */
import { RequireSession } from "@/context/SessionContext";
import { Profile } from "@/features/profile/ProfileView";
import "@/features/profile/profile.css";

export const metadata = { title: "Profile" };

export default function ProfilePage() {
  return <RequireSession title="Profile"><Profile/></RequireSession>;
}
