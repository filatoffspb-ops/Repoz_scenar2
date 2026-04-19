import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Download, FileUp, Plus, RefreshCw, Settings2, ShieldCheck, Trash2, Users } from "lucide-react";
import RepositorySidebar from "@/components/repository/Sidebar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { scenarios as baseScenarios } from "@/data/scenarios";
import { Scenario } from "@/data/types";
import {
  clearStoredScenarios,
  deleteStoredScenario,
  exportStoredScenarios,
  getStoredScenarios,
  replaceStoredScenarios,
} from "@/lib/repositoryStorage";
import { defaultAppConfig, getAppConfig, roleLabel, saveAppConfig, type AppConfig, type PreambleTemplate } from "@/lib/appConfig";
import { toast } from "sonner";

function downloadTextFile(filename: string, content: string, type = "application/json;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function percentTotal(config: AppConfig) {
  return config.balanceSettings.directions.reduce((sum, item) => sum + Number(item.targetPercent || 0), 0);
}

export default function AdminPage() {
  const [storedScenarios, setStoredScenarios] = useState<Scenario[]>([]);
  const [config, setConfig] = useState<AppConfig>(defaultAppConfig);
  const [draftPreamble, setDraftPreamble] = useState<PreambleTemplate>({ id: "", title: "", description: "" });
  const importInputRef = useRef<HTMLInputElement>(null);

  const refreshScenarios = () => setStoredScenarios(getStoredScenarios());
  const refreshConfig = () => setConfig(getAppConfig());

  useEffect(() => {
    refreshScenarios();
    refreshConfig();
  }, []);

  const isAdmin = config.currentRole === "administrator";

  const stats = useMemo(
    () => ({
      totalBase: baseScenarios.length,
      totalStored: storedScenarios.length,
      draftsNeedingReview: storedScenarios.filter((item) => item.changelog.some((entry) => entry.needs_review)).length,
      recommended: storedScenarios.filter((item) => item.quality_flags.recommended_for_flagships).length,
    }),
    [storedScenarios],
  );

  const persistConfig = (next: AppConfig) => {
    setConfig(next);
    saveAppConfig(next);
  };

  const handleExport = () => {
    downloadTextFile("gos20-admin-export.json", exportStoredScenarios());
    toast.success("Экспорт сценариев подготовлен.");
  };

  const handleClear = () => {
    clearStoredScenarios();
    refreshScenarios();
    toast.success("Локальные сценарии очищены.");
  };

  const handleDeleteOne = (scenarioId: string) => {
    deleteStoredScenario(scenarioId);
    refreshScenarios();
    toast.success(`Сценарий ${scenarioId} удалён из локального хранилища.`);
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("Файл должен содержать массив сценариев.");
      replaceStoredScenarios(parsed as Scenario[]);
      refreshScenarios();
      toast.success(`Импортировано сценариев: ${parsed.length}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось импортировать файл.";
      toast.error(message);
    } finally {
      event.target.value = "";
    }
  };

  const updateFieldToggle = (key: keyof AppConfig["constructorFields"], checked: boolean) => {
    if (!isAdmin) return;
    persistConfig({
      ...config,
      constructorFields: {
        ...config.constructorFields,
        [key]: checked,
      },
    });
  };

  const updateImmutablePrompt = (key: keyof AppConfig["immutablePrompt"], value: string | string[]) => {
    if (!isAdmin) return;
    persistConfig({
      ...config,
      immutablePrompt: {
        ...config.immutablePrompt,
        [key]: value,
      },
    });
  };

  const addPreamble = () => {
    if (!isAdmin) return;
    if (!draftPreamble.id || !draftPreamble.title || !draftPreamble.description) {
      toast.error("Заполните id, название и описание преамбулы.");
      return;
    }
    const exists = config.preambles.some((item) => item.id === draftPreamble.id);
    const nextPreambles = exists
      ? config.preambles.map((item) => (item.id === draftPreamble.id ? draftPreamble : item))
      : [...config.preambles, draftPreamble];
    persistConfig({ ...config, preambles: nextPreambles });
    setDraftPreamble({ id: "", title: "", description: "" });
    toast.success(exists ? "Преамбула обновлена." : "Преамбула добавлена.");
  };

  const deletePreamble = (id: string) => {
    if (!isAdmin) return;
    persistConfig({ ...config, preambles: config.preambles.filter((item) => item.id !== id) });
    toast.success("Преамбула удалена.");
  };

  const updateDirection = (id: string, key: "name" | "targetPercent" | "enabled", value: string | number | boolean) => {
    if (!isAdmin) return;
    persistConfig({
      ...config,
      balanceSettings: {
        ...config.balanceSettings,
        directions: config.balanceSettings.directions.map((item) =>
          item.id === id ? { ...item, [key]: value } : item,
        ),
      },
    });
  };

  const addDirection = () => {
    if (!isAdmin) return;
    const id = `direction-${Date.now()}`;
    persistConfig({
      ...config,
      balanceSettings: {
        ...config.balanceSettings,
        directions: [
          ...config.balanceSettings.directions,
          { id, name: "Новое направление", targetPercent: 0, enabled: true },
        ],
      },
    });
  };

  const removeDirection = (id: string) => {
    if (!isAdmin) return;
    persistConfig({
      ...config,
      balanceSettings: {
        ...config.balanceSettings,
        directions: config.balanceSettings.directions.filter((item) => item.id !== id),
      },
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />
      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <section className="animate-reveal-up">
            <div className="flex items-center gap-2 text-primary mb-2">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-sm font-medium">Панель управления</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2">Панель управления конструктором и локальными сценариями</h1>
            <p className="text-sm text-muted-foreground max-w-3xl">
              В текущей архитектуре это клиентская админка статического сайта. Она управляет сценариями и настройками, сохранёнными в localStorage текущего браузера.
            </p>
          </section>

          <Alert className="animate-reveal-up delay-100">
            <ShieldCheck className="h-4 w-4" />
            <AlertTitle>Важно</AlertTitle>
            <AlertDescription>
              Роли, шаблоны преамбул, баланс направлений и неизменяемая часть промпта работают в рамках текущего браузера. Серверная авторизация и общая БД в этом проекте сейчас не реализованы.
            </AlertDescription>
          </Alert>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-reveal-up delay-200">
            <Card><CardHeader className="pb-3"><CardDescription>Базовый каталог</CardDescription><CardTitle>{stats.totalBase}</CardTitle></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardDescription>Локальные сценарии</CardDescription><CardTitle>{stats.totalStored}</CardTitle></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardDescription>Требуют ревью</CardDescription><CardTitle>{stats.draftsNeedingReview}</CardTitle></CardHeader></Card>
            <Card><CardHeader className="pb-3"><CardDescription>Роль</CardDescription><CardTitle className="text-xl">{roleLabel(config.currentRole)}</CardTitle></CardHeader></Card>
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr] animate-reveal-up delay-300">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Роли доступа</CardTitle>
                <CardDescription>Администратор — полный доступ, менеджер — создание и редактирование, гость — только просмотр</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Текущая роль</Label>
                  <Select value={config.currentRole} onValueChange={(value) => persistConfig({ ...config, currentRole: value as AppConfig["currentRole"] })}>
                    <SelectTrigger><SelectValue placeholder="Выберите роль" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="administrator">Администратор</SelectItem>
                      <SelectItem value="manager">Менеджер</SelectItem>
                      <SelectItem value="guest">Гость</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="rounded-xl border p-4 text-sm text-muted-foreground">
                  <p>Роли сейчас работают как UI-ограничения внутри клиентского приложения.</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Действия с локальным хранилищем</CardTitle>
                <CardDescription>Экспорт, импорт и очистка сценариев из localStorage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" onClick={refreshScenarios}>
                  <RefreshCw className="h-4 w-4" />
                  Обновить список
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={handleExport}>
                  <Download className="h-4 w-4" />
                  Экспортировать JSON
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={handleImportClick}>
                  <FileUp className="h-4 w-4" />
                  Импортировать JSON
                </Button>
                <Button variant="destructive" className="w-full justify-start" onClick={handleClear} disabled={storedScenarios.length === 0}>
                  <Trash2 className="h-4 w-4" />
                  Очистить локальные сценарии
                </Button>
                <input ref={importInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImportFile} />
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-6 xl:grid-cols-2 animate-reveal-up delay-400">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Управляемые поля конструктора</CardTitle>
                <CardDescription>Через админку можно включать и выключать ключевые блоки конструктора</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                {([
                  ["preamble", "Выбор преамбулы"],
                  ["location", "Локация и ЦМД"],
                  ["audience", "Аудитория"],
                  ["participants", "Количество участников"],
                  ["castdev", "Кастдев"],
                  ["feedbackForm", "Форма обратной связи"],
                ] as const).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-3">
                    <Checkbox checked={config.constructorFields[key]} onCheckedChange={(checked) => updateFieldToggle(key, Boolean(checked))} disabled={!isAdmin} />
                    <span>{label}</span>
                  </label>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Неизменяемая часть промпта</CardTitle>
                <CardDescription>Редактируется только администратором</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Приветствие руководителя</Label>
                  <Textarea value={config.immutablePrompt.greeting} onChange={(event) => updateImmutablePrompt("greeting", event.target.value)} disabled={!isAdmin} />
                </div>
                <div className="space-y-2">
                  <Label>Упоминание про 10 лет</Label>
                  <Input value={config.immutablePrompt.longevityMessage} onChange={(event) => updateImmutablePrompt("longevityMessage", event.target.value)} disabled={!isAdmin} />
                </div>
                <div className="space-y-2">
                  <Label>Блок QR на соцсети</Label>
                  <Input value={config.immutablePrompt.socialQrMessage} onChange={(event) => updateImmutablePrompt("socialQrMessage", event.target.value)} disabled={!isAdmin} />
                </div>
                <div className="space-y-2">
                  <Label>Сквозные темы года</Label>
                  <Input
                    value={config.immutablePrompt.yearlyThemes.join(", ")}
                    onChange={(event) => updateImmutablePrompt("yearlyThemes", event.target.value.split(",").map((item) => item.trim()).filter(Boolean))}
                    disabled={!isAdmin}
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-6 xl:grid-cols-2 animate-reveal-up delay-500">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">CRUD типовых ТЗ / преамбул</CardTitle>
                <CardDescription>Можно добавлять, редактировать и удалять шаблоны преамбул</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3">
                  {config.preambles.map((item) => (
                    <div key={item.id} className="rounded-xl border p-4 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-medium text-foreground">{item.title}</div>
                        <Button variant="ghost" size="sm" onClick={() => setDraftPreamble(item)} disabled={!isAdmin}>Редактировать</Button>
                      </div>
                      <div className="text-xs text-muted-foreground">{item.id}</div>
                      <div className="text-sm text-muted-foreground">{item.description}</div>
                      <Button variant="destructive" size="sm" onClick={() => deletePreamble(item.id)} disabled={!isAdmin}>Удалить</Button>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border p-4 space-y-3">
                  <div className="font-medium text-foreground">Редактор преамбулы</div>
                  <Input placeholder="id" value={draftPreamble.id} onChange={(event) => setDraftPreamble((prev) => ({ ...prev, id: event.target.value }))} disabled={!isAdmin} />
                  <Input placeholder="Название" value={draftPreamble.title} onChange={(event) => setDraftPreamble((prev) => ({ ...prev, title: event.target.value }))} disabled={!isAdmin} />
                  <Textarea placeholder="Описание" value={draftPreamble.description} onChange={(event) => setDraftPreamble((prev) => ({ ...prev, description: event.target.value }))} disabled={!isAdmin} />
                  <Button onClick={addPreamble} disabled={!isAdmin}>
                    <Plus className="h-4 w-4 mr-2" />
                    Сохранить преамбулу
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Баланс направлений</CardTitle>
                <CardDescription>Настройка процентов, новых направлений и порога перекоса</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox
                    checked={config.balanceSettings.enabled}
                    onCheckedChange={(checked) =>
                      persistConfig({
                        ...config,
                        balanceSettings: { ...config.balanceSettings, enabled: Boolean(checked) },
                      })
                    }
                    disabled={!isAdmin}
                  />
                  <span>Проверка баланса включена</span>
                </label>
                <div className="space-y-2">
                  <Label>Порог перекоса, %</Label>
                  <Input
                    type="number"
                    value={config.balanceSettings.skewThreshold}
                    onChange={(event) =>
                      persistConfig({
                        ...config,
                        balanceSettings: { ...config.balanceSettings, skewThreshold: Number(event.target.value) || 0 },
                      })
                    }
                    disabled={!isAdmin}
                  />
                </div>
                <div className="rounded-xl border p-4 text-sm text-muted-foreground">
                  Сумма процентов направлений: {percentTotal(config)}%.
                </div>
                <div className="space-y-3">
                  {config.balanceSettings.directions.map((direction) => (
                    <div key={direction.id} className="rounded-xl border p-4 space-y-3">
                      <Input value={direction.name} onChange={(event) => updateDirection(direction.id, "name", event.target.value)} disabled={!isAdmin} />
                      <Input type="number" value={direction.targetPercent} onChange={(event) => updateDirection(direction.id, "targetPercent", Number(event.target.value) || 0)} disabled={!isAdmin} />
                      <label className="flex items-center gap-3 text-sm">
                        <Checkbox checked={direction.enabled} onCheckedChange={(checked) => updateDirection(direction.id, "enabled", Boolean(checked))} disabled={!isAdmin} />
                        <span>Активно</span>
                      </label>
                      <Button variant="destructive" size="sm" onClick={() => removeDirection(direction.id)} disabled={!isAdmin}>Удалить направление</Button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" onClick={addDirection} disabled={!isAdmin}>
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить направление
                </Button>
              </CardContent>
            </Card>
          </section>

          <section className="animate-reveal-up delay-600">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Локальные сценарии</CardTitle>
                <CardDescription>
                  {storedScenarios.length > 0
                    ? `Сценариев в локальном хранилище: ${storedScenarios.length}`
                    : "Пока нет локально сохранённых сценариев"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {storedScenarios.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-8 text-sm text-muted-foreground">
                    В локальном хранилище пока ничего нет. Создайте сценарий в конструкторе или импортируйте JSON.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Название</TableHead>
                        <TableHead>Направление</TableHead>
                        <TableHead>Обновлён</TableHead>
                        <TableHead className="text-right">Действия</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {storedScenarios.map((scenario) => (
                        <TableRow key={scenario.scenario_id}>
                          <TableCell className="font-mono text-xs">{scenario.scenario_id}</TableCell>
                          <TableCell>
                            <div className="font-medium text-foreground">{scenario.title}</div>
                            <div className="text-xs text-muted-foreground">{scenario.owner}</div>
                          </TableCell>
                          <TableCell>{scenario.direction || "не указано"}</TableCell>
                          <TableCell>{scenario.updated_at}</TableCell>
                          <TableCell>
                            <div className="flex justify-end gap-2">
                              <Button asChild variant="outline" size="sm">
                                <Link to={`/scenario/${scenario.scenario_id}`}>Открыть</Link>
                              </Button>
                              <Button variant="destructive" size="sm" onClick={() => handleDeleteOne(scenario.scenario_id)}>
                                Удалить
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
}
