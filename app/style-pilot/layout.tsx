import { notFound } from "next/navigation";

export const metadata = { title: "设计风格试点 · FanoQuench UI", robots: { index: false } };

export default function StylePilotLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV !== "development" && process.env.FANOQUENCH_UI_STYLE_PILOT !== "1") notFound();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.lang="zh-CN"' }} />
      {children}
    </>
  );
}
