import { DEFAULT_API_URL } from "./constants";
import type {
  CategoryFilter,
  CreateRequestInput,
  CreateRequestResult,
  FieldErrors,
  RequestItem,
} from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
const REQUESTS_URL = `${API_URL}/api/requests`;

const UNREACHABLE_MESSAGE = "Could not reach the server. Please try again.";
const SERVER_ERROR_MESSAGE = "Something went wrong on the server. Please try again.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRequestItem(value: unknown): value is RequestItem {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.category === "string" &&
    typeof value.budget === "number" &&
    typeof value.city === "string" &&
    typeof value.quoteCount === "number" &&
    typeof value.createdAt === "string"
  );
}

function readFieldErrors(body: unknown): FieldErrors | null {
  if (!isRecord(body) || !isRecord(body.details)) return null;

  const errors: FieldErrors = {};
  for (const field of ["title", "category", "budget", "city"] as const) {
    const message = body.details[field];
    if (typeof message === "string") errors[field] = message;
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

export async function getRequests(
  category: CategoryFilter,
  signal?: AbortSignal,
): Promise<RequestItem[]> {
  const query = new URLSearchParams({ category });
  const response = await fetch(`${REQUESTS_URL}?${query}`, {
    signal,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Loading requests failed with status ${response.status}`);
  }

  const body: unknown = await response.json();
  if (!Array.isArray(body) || !body.every(isRequestItem)) {
    throw new Error("Loading requests returned an unexpected response");
  }
  return body;
}

export async function createRequest(input: CreateRequestInput): Promise<CreateRequestResult> {
  let response: Response;
  try {
    response = await fetch(REQUESTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    return { kind: "failed", message: UNREACHABLE_MESSAGE };
  }

  const body: unknown = await response.json().catch(() => null);

  if (response.status === 201 && isRequestItem(body)) {
    return { kind: "created", item: body };
  }
  if (response.status === 400) {
    const details = readFieldErrors(body);
    if (details) return { kind: "invalid", details };
  }
  return { kind: "failed", message: SERVER_ERROR_MESSAGE };
}
