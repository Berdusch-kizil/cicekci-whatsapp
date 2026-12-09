import type { Category, Flower, Size } from "./types";

export const categories: Category[] = ["Buket", "Kutuda Çiçek", "Aranjman", "Orkide", "Saksı"];

export const flowers: Flower[] = [
  {
    id: 1,
    name: "Kırmızı Gül Buketi",
    price: 450,
    image: "kirmizi-gul-buketi",
    category: "Buket",
    badge: "Çok satan",
    description: "11 adet taze kırmızı gül, krem kâğıt ve ince kurdele ile elde bağlanır.",
  },
  {
    id: 2,
    name: "Papatya Demeti",
    price: 250,
    image: "papatya-demeti",
    category: "Buket",
    description: "Neşe veren, taze kesilmiş papatyalar. Sade, içten ve her ana yakışır.",
  },
  {
    id: 3,
    name: "Lale Buketi",
    price: 320,
    image: "lale-buketi",
    category: "Buket",
    badge: "Mevsimlik",
    description: "Renkli lalelerden hazırlanan, baharı eve getiren buket.",
  },
  {
    id: 4,
    name: "Pastel Gül Buketi",
    price: 520,
    image: "pastel-gul-buketi",
    category: "Buket",
    badge: "Yeni",
    description: "Pudra, krem ve şeftali tonlarında güller; okaliptüs dalları ile tamamlanır.",
  },
  {
    id: 5,
    name: "Beyaz Lilyum Aranjmanı",
    price: 380,
    image: "beyaz-lilyum-aranjmani",
    category: "Aranjman",
    description: "Zarif beyaz lilyumlar, yeşilliklerle seramik bir saksıda aranje edilir.",
  },
  {
    id: 6,
    name: "Karışık Mevsim Aranjmanı",
    price: 520,
    image: "karisik-mevsim-aranjmani",
    category: "Aranjman",
    description: "O gün tezgâhtaki en taze mevsim çiçekleriyle hazırlanan, bol renkli aranjman.",
  },
  {
    id: 7,
    name: "Kutuda Kırmızı Gül",
    price: 560,
    image: "kutuda-kirmizi-gul",
    category: "Kutuda Çiçek",
    badge: "Hediyelik",
    description: "Şık, kapaklı kutuda 15 kırmızı gül. Açıldığı an etkiler.",
  },
  {
    id: 8,
    name: "Kutuda Pastel Çiçekler",
    price: 540,
    image: "kutuda-pastel-cicekler",
    category: "Kutuda Çiçek",
    description: "Gül, ranünkül ve mevsim çiçekleri, yuvarlak bir kutuda pastel tonlarda.",
  },
  {
    id: 9,
    name: "Pembe Orkide",
    price: 650,
    image: "pembe-orkide",
    category: "Orkide",
    badge: "Yeni",
    description: "Saksıda, uzun ömürlü pembe orkide. Doğru bakımla aylarca çiçek açar.",
  },
  {
    id: 10,
    name: "Beyaz Orkide",
    price: 700,
    image: "beyaz-orkide",
    category: "Orkide",
    description: "Şık seramik saksıda beyaz orkide. Ev ve ofis için sakin bir tercih.",
  },
  {
    id: 11,
    name: "Sukulent Saksı",
    price: 180,
    image: "sukulent-saksi",
    category: "Saksı",
    description: "Bakımı kolay, mini sukulentlerden oluşan küçük bir bahçe.",
  },
  {
    id: 12,
    name: "Lavanta Saksısı",
    price: 210,
    image: "lavanta-saksisi",
    category: "Saksı",
    description: "Rengi ve kokusuyla evi dinlendiren, bakımı kolay lavanta.",
  },
];

const bouquetSizes: Size[] = [
  { id: "standart", label: "Standart", multiplier: 1, hint: "Görseldeki boy" },
  { id: "dolgun", label: "Dolgun", multiplier: 1.4, hint: "Yaklaşık %40 daha dolgun" },
  { id: "gosterisli", label: "Gösterişli", multiplier: 1.9, hint: "Yaklaşık iki kat dolgun" },
];

const arrangementSizes: Size[] = [
  { id: "standart", label: "Standart", multiplier: 1, hint: "Görseldeki boy" },
  { id: "buyuk", label: "Büyük", multiplier: 1.5, hint: "Daha geniş ve dolgun" },
];

const single: Size[] = [{ id: "standart", label: "Standart", multiplier: 1, hint: "" }];

export function sizesFor(category: Category): Size[] {
  switch (category) {
    case "Buket":
    case "Kutuda Çiçek":
      return bouquetSizes;
    case "Aranjman":
      return arrangementSizes;
    default:
      return single;
  }
}
