import RequestCard from "@/components/RequestCard";
import SkeletonCard from "@/components/SkeletonCard";
import type { LoadStatus } from "@/hooks/useRequests";
import { ALL_CATEGORIES } from "@/lib/constants";
import type { CategoryFilter, RequestItem } from "@/lib/types";

interface RequestListProps {
  category: CategoryFilter;
  items: RequestItem[];
  status: LoadStatus;
}

const MESSAGE_CLASS =
  "rounded-2xl border border-dashed border-[#DCE6F2] bg-white p-6 text-center text-sm text-slate-600 lg:rounded-xl lg:text-base";

export default function RequestList({ category, items, status }: RequestListProps) {
  if (status === "loading") {
    return (
      <div role="status" className="space-y-3 lg:space-y-2.5">
        <span className="sr-only">Loading requests</span>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (status === "error") {
    return <p className={MESSAGE_CLASS}>Could not load requests. Select a category to try again.</p>;
  }

  if (items.length === 0) {
    return (
      <p role="status" className={MESSAGE_CLASS}>
        {category === ALL_CATEGORIES
          ? "No requests exist in any category yet."
          : `No requests exist in the ${category} category yet.`}
      </p>
    );
  }

  return (
    <ul className="space-y-3 lg:space-y-2.5">
      {items.map((request) => (
        <li key={request.id}>
          <RequestCard request={request} />
        </li>
      ))}
    </ul>
  );
}
