import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import FilterPanel, { Filters, emptyFilters } from "@/components/repository/FilterPanel";
import ScenarioCard from "@/components/repository/ScenarioCard";
import RepositorySidebar from "@/components/repository/Sidebar";
import { Scenario } from "@/data/types";
import { useRepositoryScenarios } from "@/hooks/useRepositoryScenarios";

function filterScenarios(items: Scenario[], filters: Filters, statusFilter?: string): Scenario[] {
  let result = items;

  if (statusFilter === "new") {
    const recent = new Date();
    recent.setDate(recent.getDate() - 30);
    result = result.filter((s) => new Date(s.updated_at) >= recent);
  } else if (statusFilter === "recommended") {
    result = result.filter((s) => s.readiness_status === "Рекомендован к тиражированию");
  } else if (statusFilter === "pilot") {
    result = result.filter((s) => s.readiness_status === "Пилотирован");
  } else if (statusFilter === "scale") {
    result = result.filter((s) => s.quality_flags.scaled || s.readiness_status === "Рекомендован к тиражированию");
  } else if (statusFilter === "archive") {
    result = result.filter((s) => s.readiness_status === "Архив");
  }

  if (filters.formats.length > 0) {
    result = result.filter((s) => s.format.some((f) => filters.formats.includes(f)));
  }

  if (filters.districts.length > 0) {
    result = result.filter(
      (s) =>
        s.district.some((d) => filters.districts.includes(d)) ||
        s.district.includes("Универсальный") ||
        s.district.includes("Городской / сетевой"),
    );
  }

  if (filters.audiences.length > 0) {
    result = result.filter((s) => s.audience.some((a) => filters.audiences.includes(a)));
  }

  if (filters.durations.length > 0) {
    result = result.filter((s) => filters.durations.includes(s.duration));
  }

  if (filters.search.trim()) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q)) ||
        s.goal.toLowerCase().includes(q) ||
        s.scenario_id.toLowerCase().includes(q),
    );
  }

  result.sort((a, b) => {
    const aRec = a.readiness_status === "Рекомендован к тиражированию" ? 1 : 0;
    const bRec = b.readiness_status === "Рекомендован к тиражированию" ? 1 : 0;
    const dateDiff = new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    if (dateDiff !== 0) return dateDiff;
    if (aRec !== bRec) return bRec - aRec;
    return a.title.localeCompare(b.title);
  });

  return result;
}

const statusLabels: Record<string, string> = {
  new: "Новые сценарии",
  recommended: "Рекомендованные",
  pilot: "Пилотные сценарии",
  scale: "Для тиражирования",
  archive: "Архив",
};

export default function CatalogPage() {
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status") || undefined;
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const scenarios = useRepositoryScenarios();

  const filtered = useMemo(() => filterScenarios(scenarios, filters, statusFilter), [scenarios, filters, statusFilter]);
  const title = statusFilter ? statusLabels[statusFilter] || "Каталог сценариев" : "Каталог сценариев";

  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />

      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 animate-reveal-up">
            <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">{title}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              База сценариев ГОС 2.0 с поиском по формату, району, аудитории и длительности.
            </p>
          </div>

          <div className="mb-6 animate-reveal-up delay-100">
            <FilterPanel filters={filters} onChange={setFilters} resultCount={filtered.length} />
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
              <div className="rounded-full bg-muted p-4 mb-4">
                <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1">Ничего не найдено</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Попробуйте изменить параметры фильтрации или сбросить фильтры.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((scenario, i) => (
                <ScenarioCard key={scenario.scenario_id} scenario={scenario} index={i} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
