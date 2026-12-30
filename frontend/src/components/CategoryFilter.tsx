import { CATEGORY_FILTERS } from "@/lib/constants";
import type { CategoryFilter as CategoryFilterValue } from "@/lib/types";

interface CategoryFilterProps {
  value: CategoryFilterValue;
  onSelect: (category: CategoryFilterValue) => void;
}

export default function CategoryFilter({ value, onSelect }: CategoryFilterProps) {
  return (
    <div>
      <h3 id="category-filter-heading" className="text-sm font-semibold text-slate-600 lg:text-[15px] lg:leading-5 lg:font-bold">
        Filter by Category
      </h3>
      <div role="group" aria-labelledby="category-filter-heading" className="mt-2 flex flex-wrap gap-2">
        {CATEGORY_FILTERS.map((category) => {
          const active = category === value;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(category)}
              className={`min-h-11 min-w-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition lg:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7CF6] ${
                active
                  ? "border-[#2F7CF6] bg-[#2F7CF6] text-white"
                  : "border-[#CBD5E1] bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}
