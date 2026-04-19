import { QualityMetrics as QM, QualityFlags } from "@/data/types";
import { CheckCircle2, AlertCircle, Flag } from "lucide-react";

const metricLabels: Record<keyof QM, string> = {
  methodological_readiness: "Методическая готовность",
  clarity_for_host: "Понятность для ведущего",
  scalability: "Тиражируемость по сети",
  district_adaptability: "Адаптируемость под район",
  audience_engagement: "Вовлекаемость аудитории",
  resource_accessibility: "Ресурсная доступность",
  practice_confirmed: "Подтверждённость практикой",
  topic_relevance: "Актуальность темы",
};

const barColors = [
  "bg-red-400",
  "bg-orange-400",
  "bg-amber-400",
  "bg-emerald-400",
  "bg-emerald-500",
];

const flagLabels: { key: keyof QualityFlags; label: string; positive: boolean }[] = [
  { key: "piloted", label: "Пилотирован", positive: true },
  { key: "scaled", label: "Масштабирован", positive: true },
  { key: "needs_refinement", label: "Требует доработки", positive: false },
  { key: "needs_local_adaptation", label: "Нужна локальная адаптация", positive: false },
  { key: "recommended_for_flagships", label: "Рекомендован для флагманских площадок", positive: true },
];

export default function QualityMetricsDisplay({ metrics, flags }: { metrics: QM; flags: QualityFlags }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {(Object.keys(metricLabels) as (keyof QM)[]).map((key) => {
          const m = metrics[key];
          return (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground font-medium">{metricLabels[key]}</span>
                <span className="tabular-nums text-muted-foreground">{m.score}/5</span>
              </div>
              <div className="quality-bar">
                <div
                  className={`quality-bar-fill ${barColors[m.score - 1] || barColors[2]}`}
                  style={{ width: `${(m.score / 5) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">{m.comment}</p>
            </div>
          );
        })}
      </div>

      <div className="border-t pt-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Флаги</h4>
        <div className="flex flex-wrap gap-2">
          {flagLabels.map(({ key, label, positive }) => {
            const active = flags[key];
            if (!active) return null;
            return (
              <span
                key={key}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  positive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {positive ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                {label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
