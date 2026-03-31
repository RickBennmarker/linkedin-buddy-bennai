import { redirect } from "next/navigation";
import { loadConfig } from "@/lib/config";

export default function Home() {
  const config = loadConfig();
  if (config.isConfigured) {
    redirect("/chat");
  } else {
    redirect("/setup");
  }
}
