import type { SiteConfig } from "@/lib/site-config";
import DocPage, { type DocContent } from "./DocPage";

export default function PrivacyPage({ content, config }: { content: DocContent; config: SiteConfig }) {
  return <DocPage content={content} config={config} />;
}
