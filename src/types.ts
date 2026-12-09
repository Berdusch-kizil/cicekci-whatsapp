export type Category = "Buket" | "Kutuda Çiçek" | "Aranjman" | "Orkide" | "Saksı";

export interface Flower {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  category: Category;
  badge?: string;
}

export interface Size {
  id: string;
  label: string;
  multiplier: number;
  hint: string;
}
