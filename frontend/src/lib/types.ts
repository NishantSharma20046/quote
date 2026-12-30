import type { CATEGORIES, CATEGORY_FILTERS } from "./constants";

export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

export interface RequestItem {
  id: number;
  title: string;
  category: string;
  budget: number;
  city: string;
  quoteCount: number;
  createdAt: string;
}

export interface CreateRequestInput {
  title: string;
  category: Category;
  budget: number;
  city: string;
}

export type FormValues = Record<keyof CreateRequestInput, string>;

export type FieldErrors = Partial<Record<keyof CreateRequestInput, string>>;

export type CreateRequestResult =
  | { kind: "created"; item: RequestItem }
  | { kind: "invalid"; details: FieldErrors }
  | { kind: "failed"; message: string };
