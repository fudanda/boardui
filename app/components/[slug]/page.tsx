import { readFileSync } from "node:fs";
import { join } from "node:path";
import { translateChinese } from "@/components/foundations/language/messages";
import { notFound } from "next/navigation";
import { localEntries, slugOf } from "@/components/application/docs/components-index";
import { ComponentDetail, type ComponentDoc } from "@/components/application/docs/component-detail";

export const dynamicParams = false;

export function generateStaticParams() {
  return localEntries.map(entry => ({ slug: slugOf(entry) }));
}

type Params = { params: Promise<{ slug: string }> };

async function resolveEntry({ params }: Params) {
  const { slug } = await params;
  return localEntries.find(entry => slugOf(entry) === slug) ?? notFound();
}

export async function generateMetadata(props: Params) {
  const entry = await resolveEntry(props);
  return { description: translateChinese(entry.description) };
}

export default async function Page(props: Params) {
  const slug = slugOf(await resolveEntry(props));
  const path = join(process.cwd(), ".fanoquench-ui-docs", slug + ".json");
  const doc: ComponentDoc = JSON.parse(readFileSync(path, "utf8"));
  return <ComponentDetail key={slug} slug={slug} doc={doc} />;
}
