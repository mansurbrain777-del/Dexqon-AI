import type { Role } from "./users";

/** soon — bo‘lim hali namoyish (demo) ma’lumotida: menyuda «Tez kunda» belgisi chiqadi */
export type NavItem = { href: string; label: string; icon: string; roles?: Role[]; soon?: boolean };

export const nav: { group: string; items: NavItem[] }[] = [
  {
    group: "Asosiy",
    items: [
      { href: "/", label: "Bosh sahifa", icon: "home" },
      { href: "/narxlar", label: "Jonli narxlar", icon: "prices", soon: true },
      { href: "/korzinka", label: "Korzinka narxlari", icon: "market" },
      { href: "/ai", label: "AI yordamchi", icon: "ai", soon: true },
      { href: "/kalkulyator", label: "Daromad kalkulyatori", icon: "calc", soon: true },
      { href: "/prognoz", label: "Narx prognozi", icon: "forecast", soon: true },
      { href: "/xarita", label: "Bozor xaritasi", icon: "map", soon: true },
    ],
  },
  {
    group: "Savdo",
    items: [
      { href: "/marketplace", label: "Marketplace", icon: "market", soon: true },
      { href: "/xaridorlar", label: "Xaridor topish", icon: "match", soon: true },
      { href: "/auksion", label: "Auksion", icon: "auction", soon: true },
      { href: "/logistika", label: "Logistika", icon: "logistics", soon: true },
      { href: "/isrof", label: "Isrofga qarshi", icon: "waste", soon: true },
      { href: "/rastalar", label: "Rasta QR-kodlari", icon: "qr" },
      { href: "/kuzatuv", label: "QR kuzatuv", icon: "trace", soon: true },
    ],
  },
  {
    group: "Ferma",
    items: [
      { href: "/ferma", label: "Aqlli ferma", icon: "farm", soon: true },
      { href: "/ob-havo", label: "Ob-havo va hosil", icon: "weather" },
      { href: "/sifat", label: "Sifat skaneri", icon: "quality" },
    ],
  },
  {
    group: "Tahlil",
    items: [
      { href: "/analitika", label: "Analitika", icon: "analytics" },
      { href: "/bildirishnomalar", label: "Bildirishnomalar", icon: "notify", soon: true },
    ],
  },
  {
    group: "Tizim",
    items: [
      { href: "/admin", label: "Admin panel", icon: "admin", roles: ["admin"] },
      { href: "/haqida", label: "Biz haqimizda", icon: "about" },
      { href: "/kirish", label: "Kirish", icon: "auth" },
    ],
  },
];

export const titleFor = (path: string) =>
  nav.flatMap((g) => g.items).find((i) => (i.href === "/" ? path === "/" : path.startsWith(i.href)))?.label ?? "Dehqon Narxi AI";
