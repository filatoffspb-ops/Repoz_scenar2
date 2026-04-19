import { Scenario } from "@/data/types";
import { useNavigate } from "react-router-dom";
import { Clock, Users, MapPin, Star, ArrowRight } from "lucide-react";

const statusColors: Record<string, string> = {
  "Черновик": "bg-muted text-muted-foreground",
  "На проверке": "bg-gos-warm text-gos-warm-foreground",
  "Одобрен методистом": "bg-blue-50 text-blue-700",
  "Пилотирован": "bg-amber-50 text-amber-700",
  "Рекомендован к тиражированию": "bg-emerald-50 text-emerald-700",
  "Архив": "bg-muted text-muted-foreground",
};

function avgQuality(s: Scenario): number {
  const m = s.quality_metrics;
  const scores = [
    m.methodological_readiness.score,
    m.clarity_for_host.score,
    m.scalability.score,
    m.district_adaptability.score,
    m.audience_engagement.score,
    m.resource_accessibility.score,
    m.practice_confirmed.score,
    m.topic_relevance.score,
  ];
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

export default function ScenarioCard({ scenario, index }: { scenario: Scenario; index: number }) {
  const navigate = useNavigate();
  const avg = avgQuality(scenario);

  return (
    <button
      onClick={() => navigate(`/scenario/${scenario.scenario_id}`)}
      className={`group w-full text-left rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-all duration-300 active:scale-[0.98] animate-reveal-up`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">{scenario.scenario_id}</span>
          <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${statusColors[scenario.readiness_status] || "bg-muted text-muted-foreground"}`}>
            {scenario.readiness_status}
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          <span className="tabular-nums">{avg.toFixed(1)}</span>
        </div>
      </div>

      <h3 className="text-base font-semibold text-foreground mb-1.5 text-balance group-hover:text-primary transition-colors">
        {scenario.title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 text-pretty line-clamp-2">
        {scenario.summary}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {scenario.format.map((f) => (
          <span key={f} className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
            {f}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {scenario.duration}
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          {scenario.participants_min}–{scenario.participants_max}
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {scenario.district[0]}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        Открыть карточку
        <ArrowRight className="h-3 w-3" />
      </div>
    </button>
  );
}
