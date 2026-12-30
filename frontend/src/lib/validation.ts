import { BUDGET_RANGE, CATEGORIES, CITY_LENGTH, TITLE_LENGTH } from "./constants";
import type { Category, CreateRequestInput, FieldErrors, FormValues } from "./types";

export type ValidationResult =
  | { ok: true; data: CreateRequestInput }
  | { ok: false; errors: FieldErrors };

function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value);
}

function textError(
  value: string,
  label: string,
  { min, max }: { min: number; max: number },
): string | undefined {
  if (value.length < min || value.length > max) {
    return `${label} must be ${min} to ${max} characters.`;
  }
  if (value.includes("\0")) {
    return `${label} contains an unsupported character.`;
  }
  return undefined;
}

export function validateForm(values: FormValues): ValidationResult {
  const title = values.title.trim();
  const city = values.city.trim();
  const { category } = values;
  const budget = Number(values.budget);

  const errors: FieldErrors = {};

  const titleError = textError(title, "Title", TITLE_LENGTH);
  if (titleError) errors.title = titleError;

  if (!isCategory(category)) errors.category = "Select a category.";

  if (
    !Number.isInteger(budget) ||
    budget < BUDGET_RANGE.min ||
    budget > BUDGET_RANGE.max
  ) {
    errors.budget = "Budget must be a whole number from 1 to 10,000,000.";
  }

  if (city === "") {
    errors.city = "Select a city.";
  } else {
    const cityError = textError(city, "City", CITY_LENGTH);
    if (cityError) errors.city = cityError;
  }

  if (Object.keys(errors).length > 0 || !isCategory(category)) {
    return { ok: false, errors };
  }
  return { ok: true, data: { title, category, budget, city } };
}
