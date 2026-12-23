/** Renders the FinSight AI support and getting-started route. */
import { SupportView } from "@/features/support/SupportView";
import "@/features/support/support.css";

export const metadata = {title: "Support"};

export default function SupportPage() {
  return <SupportView/>;
}

