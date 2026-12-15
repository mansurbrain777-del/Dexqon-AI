export type Role = "farmer" | "buyer" | "b2b" | "logistics" | "admin";

export const ROLE_LABEL: Record<Role | "guest", string> = {
  guest: "Mehmon",
  farmer: "Dehqon",
  buyer: "Xaridor",
  b2b: "Supermarket / Restoran",
  logistics: "Logistika kompaniyasi",
  admin: "Administrator",
};

/** Demo foydalanuvchilar — parollar serverda ishga tushishda scrypt bilan hashlanadi */
export const DEMO_USERS: { email: string; name: string; role: Role; region: string; pass: string }[] = [
  { email: "dehqon@demo.uz", name: "Sherzod Karimov", role: "farmer", region: "NV", pass: "Dehqon2026!" },
  { email: "xaridor@demo.uz", name: "Aziza Mirzayeva", role: "buyer", region: "SA", pass: "Xaridor2026!" },
  { email: "b2b@demo.uz", name: "Korzinka Samarqand", role: "b2b", region: "SA", pass: "Biznes2026!" },
  { email: "logistika@demo.uz", name: "TezYuk Logistics", role: "logistics", region: "TK", pass: "Yuk2026!" },
  { email: "admin@demo.uz", name: "Platforma admini", role: "admin", region: "TK", pass: "Admin2026!" },
];
