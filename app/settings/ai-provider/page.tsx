/** Renders AI provider configuration under the settings navigation. */
import { AiProviderView } from "@/features/settings/ai-provider/AiProviderView";
import "@/features/settings/ai-provider/ai-provider.css";

export const metadata = { title: "AI provider" };

export default function AiProviderPage() {
  return <AiProviderView/>;
}
