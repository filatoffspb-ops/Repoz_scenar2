import RepositorySidebar from "@/components/repository/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import {
  ArchiveRestore,
  BookOpen,
  FlaskConical,
  LayoutTemplate,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Star,
} from "lucide-react";

const archivedLinks = [
  {
    title: "Подбор по параметрам",
    description: "Быстрый переход к каталогу с заранее открытыми фильтрами.",
    to: "/?filter=open",
    icon: SlidersHorizontal,
  },
  {
    title: "Новые",
    description: "Сценарии, обновлённые за последние 30 дней.",
    to: "/?status=new",
    icon: Sparkles,
  },
  {
    title: "Рекомендованные",
    description: "Подборка сценариев со статусом тиражирования.",
    to: "/?status=recommended",
    icon: Star,
  },
  {
    title: "Пилоты",
    description: "Форматы, которые проходят или недавно прошли пилот.",
    to: "/?status=pilot",
    icon: FlaskConical,
  },
  {
    title: "Таксономии",
    description: "Справочные классификаторы репозитория.",
    to: "/taxonomies",
    icon: BookOpen,
  },
  {
    title: "Техническое задание MVP",
    description: "Ранее скрытый модуль со структурой MVP, полями и тест-кейсами.",
    to: "/mvp-spec",
    icon: LayoutTemplate,
  },
  {
    title: "Конституция (legacy)",
    description: "Старый прямой маршрут документа для совместимости со ссылками.",
    to: "/constitution",
    icon: ScrollText,
  },
];

export default function ArchivePage() {
  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />
      <main className="min-h-screen flex-1 lg:ml-64">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          <section className="animate-reveal-up">
            <div className="mb-2 flex items-center gap-2 text-primary">
              <ArchiveRestore className="h-5 w-5" />
              <span className="text-sm font-medium">Архив разделов</span>
            </div>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">Архив</h1>
            <p className="max-w-3xl text-sm text-muted-foreground">
              Здесь собраны разделы и быстрые переходы, которые убраны из основной навигации, но остаются доступными.
            </p>
          </section>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 animate-reveal-up delay-100">
            {archivedLinks.map((item) => (
              <Card key={item.title} className="transition-colors hover:border-primary/40">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{item.title}</CardTitle>
                      <CardDescription>{item.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link to={item.to} className="text-sm font-medium text-primary underline underline-offset-4">
                    Открыть раздел
                  </Link>
                </CardContent>
              </Card>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
