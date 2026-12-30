"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { createRequest } from "@/lib/api";
import { CATEGORIES, CATEGORY_EMOJI, CITY_EMOJI, UAE_CITIES } from "@/lib/constants";
import type { FieldErrors, FormValues, RequestItem } from "@/lib/types";
import { validateForm } from "@/lib/validation";

interface AddRequestFormProps {
  onCreated: (item: RequestItem) => void;
  onFailure: (message: string) => void;
  onSubmitStart?: () => void;
}

type FieldName = keyof FormValues;

const EMPTY_VALUES: FormValues = { title: "", category: "", budget: "", city: "" };

const CONTROL_CLASSES =
  "min-h-11 w-full rounded-xl border bg-white text-base text-slate-800 " +
  "lg:h-12 lg:rounded-[10px] lg:text-[17px] " +
  "focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[#2F7CF6]";

function borderClass(error: string | undefined): string {
  return error ? "border-red-500" : "border-[#CBD5E1]";
}

export default function AddRequestForm({
  onCreated,
  onFailure,
  onSubmitStart,
}: AddRequestFormProps) {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSending, setIsSending] = useState(false);

  function controlProps(name: FieldName) {
    return {
      id: `request-${name}`,
      name,
      value: values[name],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { value } = event.target;
        setValues((current) => ({ ...current, [name]: value }));
      },
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `request-${name}-error` : undefined,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const result = validateForm(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setIsSending(true);
    onSubmitStart?.();
    const response = await createRequest(result.data);
    setIsSending(false);

    switch (response.kind) {
      case "created":
        setValues(EMPTY_VALUES);
        onCreated(response.item);
        break;
      case "invalid":
        setErrors(response.details);
        break;
      case "failed":
        onFailure(response.message);
        break;
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4 lg:mt-3.5 lg:space-y-2.5">
      <Field name="title" label="Title" error={errors.title}>
        <input
          {...controlProps("title")}
          type="text"
          placeholder="e.g., Office AC Maintenance"
          className={`${CONTROL_CLASSES} px-3 lg:placeholder:text-[15px] ${borderClass(errors.title)}`}
        />
      </Field>

      <Field name="category" label="Category" error={errors.category}>
        <select
          {...controlProps("category")}
          className={`${CONTROL_CLASSES} px-3 ${borderClass(errors.category)}`}
        >
          <option value="">Select...</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category} {CATEGORY_EMOJI[category]}
            </option>
          ))}
        </select>
      </Field>

      <Field name="budget" label="Budget (AED)" error={errors.budget}>
        <div className={`${CONTROL_CLASSES} flex overflow-hidden ${borderClass(errors.budget)}`}>
          <span
            aria-hidden="true"
            className="flex items-center pl-3 font-semibold text-slate-500"
          >
            AED
          </span>
          <input
            {...controlProps("budget")}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder="1500"
            className="min-w-0 flex-1 bg-transparent px-2 outline-none"
          />
        </div>
      </Field>

      <Field name="city" label="City" error={errors.city}>
        <select
          {...controlProps("city")}
          className={`${CONTROL_CLASSES} px-3 ${borderClass(errors.city)}`}
        >
          <option value="">Select...</option>
          {UAE_CITIES.map((city) => (
            <option key={city} value={city}>
              {city} {CITY_EMOJI[city]}
            </option>
          ))}
        </select>
      </Field>

      <button
        type="submit"
        disabled={isSending}
        aria-busy={isSending}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F47458] bg-linear-to-b from-[#F7856A] to-[#F47458] px-4 py-2.5 font-bold text-white shadow-sm transition-colors hover:bg-[#E56245] hover:bg-none lg:!mt-4 lg:h-[52px] lg:rounded-[10px] lg:py-0 lg:text-[17px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7CF6] disabled:cursor-wait disabled:opacity-75"
      >
        {isSending && (
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          />
        )}
        Submit Request 🚀
      </button>
    </form>
  );
}

interface FieldProps {
  name: FieldName;
  label: string;
  error: string | undefined;
  children: ReactNode;
}

function Field({ name, label, error, children }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={`request-${name}`}
        className="mb-1 block text-sm font-medium text-slate-700 lg:text-[15px] lg:leading-5 lg:font-bold"
      >
        {label}
      </label>
      {children}
      {error && (
        <p id={`request-${name}-error`} className="mt-1 text-xs text-red-600 lg:text-[13px] lg:leading-4">
          {error}
        </p>
      )}
    </div>
  );
}
