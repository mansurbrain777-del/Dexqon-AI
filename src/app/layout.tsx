import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { site } from "@/data/site";
import { getSession } from "@/server/auth";
import { getDb } from "@/server/db";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin", "cyrillic"], weight: ["400", "500", "600", "700", "800"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — fermadan bozorgacha`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  icons: { icon: "/icon.svg" },
  openGraph: { type: "website", locale: "uz_UZ", siteName: site.name },
};

export const viewport: Viewport = { themeColor: "#07110D" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  const db = await getDb();
  const unread = db.notices.filter((n) => !n.read && (!n.user || n.user === user?.email)).length;
  return (
    <html lang="uz" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("dn:theme");if(t)document.documentElement.dataset.theme=t}catch(e){}` }} />
        <Shell user={user} unread={unread}>{children}</Shell>
      </body>
    </html>
  );
}
