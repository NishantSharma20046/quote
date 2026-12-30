import { z } from "zod";

export const CATEGORIES = ["Home Services", "Events", "IT & Tech", "Logistics"] as const;

const TITLE_MESSAGE = "Title must be 3 to 120 characters.";
const CATEGORY_MESSAGE = "Select a category.";
const BUDGET_MESSAGE = "Budget must be a whole number from 1 to 10,000,000.";
const CITY_MESSAGE = "City must be 2 to 60 characters.";
const CITY_MISSING_MESSAGE = "Select a city.";

const hasNoNul = (value: string): boolean => !value.includes("\0");

export const createRequestSchema = z.object({
  title: z
    .string({ error: TITLE_MESSAGE })
    .trim()
    .min(3, { error: TITLE_MESSAGE })
    .max(120, { error: TITLE_MESSAGE })
    .refine(hasNoNul, { error: "Title contains an unsupported character." }),
  category: z.enum(CATEGORIES, { error: CATEGORY_MESSAGE }),
  budget: z
    .number({ error: BUDGET_MESSAGE })
    .int({ error: BUDGET_MESSAGE })
    .min(1, { error: BUDGET_MESSAGE })
    .max(10_000_000, { error: BUDGET_MESSAGE }),
  city: z
    .string({ error: CITY_MISSING_MESSAGE })
    .trim()
    .min(2, {
      error: (issue) => (issue.input === "" ? CITY_MISSING_MESSAGE : CITY_MESSAGE),
    })
    .max(60, { error: CITY_MESSAGE })
    .refine(hasNoNul, { error: "City contains an unsupported character." }),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type FieldErrors = Partial<Record<keyof CreateRequestInput, string>>;

function isPlainObject(value: unknown): value is object {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isField(key: unknown): key is keyof CreateRequestInput {
  return typeof key === "string" && Object.hasOwn(createRequestSchema.shape, key);
}

export function parseCreateRequest(
  body: unknown,
): { ok: true; data: CreateRequestInput } | { ok: false; details: FieldErrors } {
  const result = createRequestSchema.safeParse(isPlainObject(body) ? body : {});
  if (result.success) {
    return { ok: true, data: result.data };
  }

  const details: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (isField(field)) details[field] ??= issue.message;
  }
  return { ok: false, details };
}
