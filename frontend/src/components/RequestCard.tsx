import { formatBudget, formatQuoteCount } from "@/lib/format";
import type { RequestItem } from "@/lib/types";

export default function RequestCard({ request }: { request: RequestItem }) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-start sm:justify-between lg:min-h-[76px] lg:items-center lg:gap-3 lg:rounded-xl lg:px-4 lg:py-3 lg:shadow-[0_2px_6px_rgb(30_58_95/0.08)] lg:hover:shadow-[0_3px_10px_rgb(30_58_95/0.16)]">
      <div className="min-w-0">
        <h3 className="font-bold wrap-anywhere lg:text-[17px] lg:leading-6">{request.title}</h3>
        <p className="mt-1 text-sm text-slate-600 wrap-anywhere lg:mt-0.5 lg:text-[14.5px] lg:leading-5">
          <TagIcon /> {request.category} • <span aria-hidden="true">💰</span>{" "}
          <span className="whitespace-nowrap">{formatBudget(request.budget)}</span> • <PinIcon />{" "}
          {request.city}
        </p>
      </div>
      <span className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-full bg-[#E6F7EE] px-3 py-1 text-sm font-semibold text-[#1E8E5A] lg:h-8 lg:min-w-[112px] lg:self-center lg:py-0 lg:font-bold">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
          <path d="M5 3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-6 5v-5H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" />
        </svg>
        {formatQuoteCount(request.quoteCount)}
      </span>
    </article>
  );
}

const ICON_CLASSES = "inline size-[1.05em] align-[-0.15em]";

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" className={ICON_CLASSES} aria-hidden="true">
      <path fill="#2F7CF6" d="M3 3h8.500l10 10-8.500 8.500-10-10Z" />
      <circle cx="7.500" cy="7.500" r="1.800" fill="#fff" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className={ICON_CLASSES} aria-hidden="true">
      <path fill="#E5484D" d="M12 1.500a8 8 0 0 1 8 8c0 5.500-8 13-8 13s-8-7.500-8-13a8 8 0 0 1 8-8Z" />
      <circle cx="12" cy="9.500" r="3" fill="#fff" />
    </svg>
  );
}
