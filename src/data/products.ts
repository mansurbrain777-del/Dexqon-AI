export type ProductId = "tomato" | "potato" | "onion" | "cucumber" | "carrot" | "apple" | "grape";

export type Product = {
  id: ProductId;
  name: string;
  icon: string;
  /** Navoiy ulgurji bazaviy narxi, so‘m/kg */
  base: number;
  /** Saqlanish muddati, kun */
  life: number;
  /** Yo‘lda kunlik yo‘qotish, % */
  loss: number;
  /** Mavsumiy tebranish amplitudasi */
  amp: number;
  /** Narx cho‘qqisi oyi (0–11) */
  peak: number;
  /** Sovutgich talab qiladimi */
  cold: boolean;
  /** Yetilganlik rangi (HSL hue oralig‘i) */
  hue: [number, number];
};

export const products: Product[] = [
  { id: "tomato", name: "Pomidor", icon: "🍅", base: 6000, life: 7, loss: 2.2, amp: 0.32, peak: 2, cold: true, hue: [0, 20] },
  { id: "potato", name: "Kartoshka", icon: "🥔", base: 4000, life: 90, loss: 0.3, amp: 0.18, peak: 5, cold: false, hue: [30, 50] },
  { id: "onion", name: "Piyoz", icon: "🧅", base: 2500, life: 120, loss: 0.25, amp: 0.24, peak: 4, cold: false, hue: [25, 45] },
  { id: "cucumber", name: "Bodring", icon: "🥒", base: 5500, life: 6, loss: 2.8, amp: 0.4, peak: 1, cold: true, hue: [80, 130] },
  { id: "carrot", name: "Sabzi", icon: "🥕", base: 3000, life: 60, loss: 0.4, amp: 0.2, peak: 5, cold: false, hue: [15, 35] },
  { id: "apple", name: "Olma", icon: "🍎", base: 9000, life: 150, loss: 0.2, amp: 0.22, peak: 6, cold: true, hue: [350, 20] },
  { id: "grape", name: "Uzum", icon: "🍇", base: 12000, life: 10, loss: 1.8, amp: 0.45, peak: 4, cold: true, hue: [270, 320] },
];

export const productIds = products.map((p) => p.id) as [ProductId, ...ProductId[]];
export const productById = (id: string) => products.find((p) => p.id === id);
export const pname = (id: string) => productById(id)?.name ?? id;
