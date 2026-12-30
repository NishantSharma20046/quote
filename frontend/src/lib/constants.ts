export const CATEGORIES = [
  "Home Services",
  "Events",
  "IT & Tech",
  "Logistics",
] as const;

export const ALL_CATEGORIES = "All";

export const CATEGORY_FILTERS = [ALL_CATEGORIES, ...CATEGORIES] as const;

export const UAE_CITIES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Al Ain",
] as const;

export const TITLE_LENGTH = { min: 3, max: 120 } as const;
export const CITY_LENGTH = { min: 2, max: 60 } as const;
export const BUDGET_RANGE = { min: 1, max: 10_000_000 } as const;

export const DEFAULT_API_URL = "http://localhost:4000";

export const CATEGORY_EMOJI: Record<(typeof CATEGORIES)[number], string> = {
  "Home Services": "🛠️",
  Events: "🎉",
  "IT & Tech": "💻",
  Logistics: "🚚",
};

export const CITY_EMOJI: Record<(typeof UAE_CITIES)[number], string> = {
  Dubai: "🏙️",
  "Abu Dhabi": "🕌",
  Sharjah: "🏛️",
  Ajman: "🏖️",
  "Ras Al Khaimah": "⛰️",
  Fujairah: "🌊",
  "Al Ain": "🌴",
};
