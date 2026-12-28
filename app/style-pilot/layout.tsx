import "@/styles/presets/ant/index.css";
import { pilotBootstrap } from "@/components/foundations/appearance/bootstrap";
import { appearanceKey } from "@/components/foundations/appearance/preferences";
import { ACCENT_SHADES, TAILWIND_RAMPS } from "@/components/application/theme/accent";
import { BoardUIProvider } from "@/components/foundations/appearance/provider";
import { notFound } from "next/navigation";

export const metadata = { title: "设计风格试点 · BoardUI", robots: { index: false } };

export default function StylePilotLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV !== "development" && process.env.BOARDUI_STYLE_PILOT !== "1") notFound();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: pilotBootstrap(appearanceKey, ACCENT_SHADES, TAILWIND_RAMPS) }} />
      <BoardUIProvider>{children}</BoardUIProvider>
    </>
  );
}
