import { useState } from "react";
import { FORMATS, DISTRICTS, AUDIENCES, DURATIONS, Format, District, Audience, Duration } from "@/data/types";
import { Search, SlidersHorizontal, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Filters {
  formats: Format[];
  districts: District[];
  audiences: Audience[];
  durations: Duration[];
  search: string;
}

export const emptyFilters: Filters = {
  formats: [],
  districts: [],
  audiences: [],
  durations: [],
  search: "",
};

interface FilterPanelProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  resultCount: number;
}

function FilterSection({
  title,
  items,
  selected,
  onToggle,
}: {
  title: string;
  items: readonly string[];
  selected: string[];
  onToggle: (item: string) => void;
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const isActive = selected.includes(item);
          return (
            <button
              key={item}
              onClick={() => onToggle(item)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 active:scale-[0.97] ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function FilterPanel({ filters, onChange, resultCount }: FilterPanelProps) {
  const [expanded, setExpanded] = useState(true);

  const toggleItem = <T extends string>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];

  const activeCount =
    filters.formats.length + filters.districts.length + filters.audiences.length + filters.durations.length;

  const hasFilters = activeCount > 0 || filters.search.length > 0;

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      {/* Search bar */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <input
          type="text"
          placeholder="Поиск по названию, описанию, тегам..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        {filters.search && (
          <button onClick={() => onChange({ ...filters, search: "" })}>
            <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>

      {/* Toggle + meta */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Фильтры
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground leading-none">
              {activeCount}
            </span>
          )}
        </button>
        <div className="flex items-center gap-3">
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onChange(emptyFilters)}
              className="h-7 text-xs text-muted-foreground"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Сбросить
            </Button>
          )}
          <span className="text-xs text-muted-foreground tabular-nums">
            {resultCount} {resultCount === 1 ? "сценарий" : resultCount < 5 ? "сценария" : "сценариев"}
          </span>
        </div>
      </div>

      {/* Filter sections */}
      {expanded && (
        <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4 animate-reveal-up">
          <FilterSection
            title="Формат"
            items={FORMATS}
            selected={filters.formats}
            onToggle={(item) => onChange({ ...filters, formats: toggleItem(filters.formats, item as Format) })}
          />
          <FilterSection
            title="Район"
            items={DISTRICTS}
            selected={filters.districts}
            onToggle={(item) => onChange({ ...filters, districts: toggleItem(filters.districts, item as District) })}
          />
          <FilterSection
            title="Аудитория"
            items={AUDIENCES}
            selected={filters.audiences}
            onToggle={(item) => onChange({ ...filters, audiences: toggleItem(filters.audiences, item as Audience) })}
          />
          <FilterSection
            title="Длительность"
            items={DURATIONS}
            selected={filters.durations}
            onToggle={(item) => onChange({ ...filters, durations: toggleItem(filters.durations, item as Duration) })}
          />
        </div>
      )}
    </div>
  );
}
