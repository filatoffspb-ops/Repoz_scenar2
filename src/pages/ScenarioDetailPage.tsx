import { useParams, useNavigate } from "react-router-dom";
import RepositorySidebar from "@/components/repository/Sidebar";
import QualityMetricsDisplay from "@/components/repository/QualityMetrics";
import ChangelogDisplay from "@/components/repository/ChangelogDisplay";
import {
  ArrowLeft,
  Clock,
  Users,
  MapPin,
  Target,
  Wrench,
  Building,
  UserCheck,
  Tag,
  Calendar,
  Wifi,
  DollarSign,
  Download,
  Pencil,
  Copy,
  CheckSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useRepositoryScenarios } from "@/hooks/useRepositoryScenarios";

const statusColors: Record<string, string> = {
  "Черновик": "bg-muted text-muted-foreground",
  "На проверке": "bg-gos-warm text-gos-warm-foreground",
  "Одобрен методистом": "bg-blue-50 text-blue-700",
  "Пилотирован": "bg-amber-50 text-amber-700",
  "Рекомендован к тиражированию": "bg-emerald-50 text-emerald-700",
  "Архив": "bg-muted text-muted-foreground",
};

const tabs = [
  { id: "description", label: "Описание" },
  { id: "params", label: "Параметры" },
  { id: "plan", label: "Сценарный план" },
  { id: "materials", label: "Материалы" },
  { id: "quality", label: "Качество" },
  { id: "versions", label: "Версии" },
  { id: "conducted", label: "Где проводился" },
];

export default function ScenarioDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("description");
  const scenarios = useRepositoryScenarios();

  const scenario = scenarios.find((s) => s.scenario_id === id);

  if (!scenario) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-semibold mb-2">Сценарий не найден</h2>
          <Button variant="outline" onClick={() => navigate("/")}>Вернуться в каталог</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />

      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors active:scale-[0.97]"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад к каталогу
          </button>

          {/* Header */}
          <div className="mb-8 animate-reveal-up">
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className="text-sm font-mono text-muted-foreground">{scenario.scenario_id}</span>
              <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${statusColors[scenario.readiness_status]}`}>
                {scenario.readiness_status}
              </span>
              <span className="text-xs text-muted-foreground">v{scenario.version}</span>
              <span className="text-xs text-muted-foreground">Обновлён {scenario.updated_at}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance mb-2">
              {scenario.title}
            </h1>
            <p className="text-base text-muted-foreground text-pretty">{scenario.summary}</p>

            {/* Quick info */}
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {scenario.duration}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {scenario.participants_min}–{scenario.participants_max} участников
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {scenario.district.join(", ")}
              </span>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2 mt-6">
              <Button size="sm">
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Скачать пакет
              </Button>
              <Button variant="outline" size="sm">
                <Pencil className="h-3.5 w-3.5 mr-1.5" />
                Предложить правку
              </Button>
              <Button variant="outline" size="sm">
                <Copy className="h-3.5 w-3.5 mr-1.5" />
                Клонировать под площадку
              </Button>
              <Button variant="outline" size="sm">
                <CheckSquare className="h-3.5 w-3.5 mr-1.5" />
                Отметить проведение
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b mb-6">
            <div className="flex gap-0 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div className="animate-fade-in" key={activeTab}>
            {activeTab === "description" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    Цель
                  </h3>
                  <p className="text-sm text-muted-foreground">{scenario.goal}</p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2">Форматы</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.format.map((f) => (
                      <span key={f} className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{f}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2">Аудитория</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.audience.map((a) => (
                      <span key={a} className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">{a}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Tag className="h-4 w-4 text-primary" />
                    Теги
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.tags.map((t) => (
                      <span key={t} className="rounded-md border px-2.5 py-1 text-xs text-muted-foreground">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "params" && (
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Building, label: "Требования к площадке", value: scenario.space_requirements },
                  { icon: Users, label: "Участники", value: `${scenario.participants_min}–${scenario.participants_max} чел.` },
                  { icon: UserCheck, label: "Роль ведущего", value: scenario.host_role },
                  { icon: Wrench, label: "Уровень ведущего", value: scenario.host_level },
                  { icon: Calendar, label: "Сезонность", value: scenario.seasonality || "Не указана" },
                  { icon: Wifi, label: "Формат проведения", value: scenario.online_offline },
                  { icon: DollarSign, label: "Стоимость реализации", value: scenario.cost_level },
                  { icon: Tag, label: "Владелец", value: scenario.owner },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border bg-card p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{item.label}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{item.value}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "plan" && (
              <div className="rounded-lg border bg-card p-6">
                <h3 className="text-sm font-semibold text-foreground mb-4">Сценарный план</h3>
                <div className="space-y-3">
                  {scenario.scenario_plan.split("\n").map((line, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <p className="text-muted-foreground">{line.replace(/^\d+\.\s*/, "")}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "materials" && (
              <div className="space-y-4">
                <div className="rounded-lg border bg-card p-6">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-primary" />
                    Необходимые ресурсы
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {scenario.resources.map((r) => (
                      <span key={r} className="rounded-md bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">{r}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "quality" && (
              <QualityMetricsDisplay metrics={scenario.quality_metrics} flags={scenario.quality_flags} />
            )}

            {activeTab === "versions" && (
              <ChangelogDisplay entries={scenario.changelog} />
            )}

            {activeTab === "conducted" && (
              <div className="space-y-3">
                {scenario.conducted_at && scenario.conducted_at.length > 0 ? (
                  scenario.conducted_at.map((place, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg border bg-card p-4">
                      <MapPin className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-sm text-foreground">{place}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-sm text-muted-foreground">
                    Проведение пока не зафиксировано
                  </div>
                )}

                {scenario.adaptations && scenario.adaptations.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-foreground mb-3">Адаптации</h3>
                    {scenario.adaptations.map((a, i) => (
                      <div key={i} className="rounded-lg border bg-card p-4 mb-2 text-sm text-muted-foreground">{a}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
