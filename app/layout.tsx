import { InboxProvider } from "@/components/application/app-shell/inbox";
import { StarterNavigation } from "@/components/application/app-shell/starter-navigation";
import type { Metadata } from "next";
import { appearanceBootstrap } from "@/components/foundations/appearance/bootstrap";
import { BoardUIProvider } from "@/components/foundations/appearance/provider";
import { appearanceKey } from "@/components/foundations/appearance/preferences";
import { ACCENT_SHADES, TAILWIND_RAMPS } from "@/components/application/theme/accent";
import { Inter, JetBrains_Mono } from "next/font/google";
import { LanguageProvider } from "@/components/foundations/language/language";
import { defaultLocale } from "@/components/foundations/language/messages";

import "@fontsource-variable/noto-sans-sc";
import "@/styles/globals.css";
import "@/styles/presets/ant/index.css";
import "@/styles/presets/semi/index.css";

// BoardUI's type scale is set in Inter with the optical-size axis, so display
// sizes render in the display grade and body sizes in the text grade from one
// variable font. The variable names are what styles/typography.css expects.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-source",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  description: "体验 BoardUI 的后台管理、数据图表、AI 工作台和组件示例。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={defaultLocale}
      dir="ltr"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: appearanceBootstrap(appearanceKey, ACCENT_SHADES, TAILWIND_RAMPS) }} />
        <BoardUIProvider>
          <LanguageProvider>
            <StarterNavigation><InboxProvider>{children}</InboxProvider></StarterNavigation>
          </LanguageProvider>
        </BoardUIProvider>
      </body>
    </html>
  );
}
