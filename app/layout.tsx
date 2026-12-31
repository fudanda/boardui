import { InboxProvider } from "@/components/application/app-shell/inbox";
import { StarterNavigation } from "@/components/application/app-shell/starter-navigation";
import type { Metadata } from "next";
import { appearanceBootstrap } from "@/components/foundations/appearance/bootstrap";
import { FanoQuenchUIProvider } from "@/components/foundations/appearance/provider";
import { appearanceKey } from "@/components/foundations/appearance/preferences";
import { ACCENT_SHADES, TAILWIND_RAMPS } from "@/components/application/theme/accent";
import { LanguageProvider } from "@/components/foundations/language/language";
import { defaultLocale } from "@/components/foundations/language/messages";

import "@fontsource-variable/inter/standard.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/noto-sans-sc";
import "@/styles/globals.css";
import "@/styles/presets/ant/index.css";
import "@/styles/presets/semi/index.css";

export const metadata: Metadata = {
  applicationName: "FanoQuench UI",
  icons: { icon: "/brand/fanoquench-ui.svg" },
  description: "体验 FanoQuench UI 的后台管理、数据图表、AI 工作台和组件示例。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={defaultLocale}
      dir="ltr"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: appearanceBootstrap(appearanceKey, ACCENT_SHADES, TAILWIND_RAMPS) }} />
        <FanoQuenchUIProvider persist>
          <LanguageProvider>
            <StarterNavigation><InboxProvider>{children}</InboxProvider></StarterNavigation>
          </LanguageProvider>
        </FanoQuenchUIProvider>
      </body>
    </html>
  );
}
