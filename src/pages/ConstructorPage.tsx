import { useEffect, useMemo, useState } from "react";
import RepositorySidebar from "@/components/repository/Sidebar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  cmdByDistrict,
  constructorAudiences,
  constructorDefaults,
  constructorDistricts,
  constructorDurations,
  constructorFormats,
  constructorThemes,
  generateScenario,
  generatedResultToScenario,
  goalOptions,
  licenseOptions,
  participantOptions,
  resourceOptions,
  skillLevelOptions,
  type ConstructorFormValues,
} from "@/data/constructor";
import { getVenueRooms } from "@/data/venues";
import { getAppConfig, roleLabel } from "@/lib/appConfig";
import { calculateDirectionDistribution } from "@/lib/scenarioDirection";
import { saveStoredScenario } from "@/lib/repositoryStorage";
import { useRepositoryScenarios } from "@/hooks/useRepositoryScenarios";
import { saveRemoteScenario, upsertRemoteFeedbackForm } from "@/lib/api";
import { AlertTriangle, CheckCircle2, Copy, Download, ExternalLink, QrCode, Save, Settings2, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";

const aiTools = [
  { label: "Гига Чат", url: "https://giga.chat/" },
  { label: "DeepSeek", url: "https://chat.deepseek.com/" },
  { label: "Яндекс", url: "https://alice.yandex.ru/about" },
] as const;

function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function downloadFile(filename: string, content: string, type = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function participantsLabelToNumber(value: ConstructorFormValues["participants"]) {
  if (!value) return 0;
  if (value === "80+") return 80;
  return Number(value);
}

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

export default function ConstructorPage() {
  const [config, setConfig] = useState(getAppConfig());
  const [values, setValues] = useState<ConstructorFormValues>(constructorDefaults);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const scenarios = useRepositoryScenarios();

  useEffect(() => setConfig(getAppConfig()), []);

  useEffect(() => {
    const cmds = cmdByDistrict[values.district] || [];
    if (!cmds.includes(values.cmd)) setValues((prev) => ({ ...prev, cmd: cmds[0] || "" }));
  }, [values.district, values.cmd]);

  useEffect(() => {
    const rooms = getVenueRooms(values.cmd);
    if (!rooms.find((room) => room.name === values.selectedHall)) {
      setValues((prev) => ({ ...prev, selectedHall: rooms[0]?.name || "" }));
    }
  }, [values.cmd, values.selectedHall]);

  const generated = useMemo(() => generateScenario(values, config), [values, config]);
  const updateValue = <K extends keyof ConstructorFormValues>(key: K, value: ConstructorFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const isGuest = config.currentRole === "guest";
  const isAdmin = config.currentRole === "administrator";
  const activeDirections = config.balanceSettings.directions.filter((item) => item.enabled);
  const directionStats = useMemo(
    () => calculateDirectionDistribution(scenarios, config.balanceSettings),
    [scenarios, config.balanceSettings],
  );
  const selectedDirectionStat = directionStats.find((item) => item.name === values.direction);
  const balanceWarning =
    config.balanceSettings.enabled &&
    values.direction &&
    selectedDirectionStat &&
    selectedDirectionStat.share >= selectedDirectionStat.targetPercent + config.balanceSettings.skewThreshold
      ? `Направление «${values.direction}» выше целевого баланса. Это предупреждение, сохранение не блокируется.`
      : "";
  const blockingIssues = generated.blockingIssues;
  const warnings = balanceWarning ? [...generated.warnings, balanceWarning] : generated.warnings;

  const selectedHall = getVenueRooms(values.cmd).find((room) => room.name === values.selectedHall);
  const participantsNumber = participantsLabelToNumber(values.participants);
  const hallOverload = selectedHall && participantsNumber > selectedHall.capacity;
  const requiredStaff = participantsNumber
    ? `${Math.ceil(participantsNumber / 20)}-${Math.ceil(participantsNumber / 15)} сотрудников`
    : "Не рассчитано";

  const handleCopyPrompt = async () => {
    try {
      await copyText(generated.prompt);
      toast.success("Промпт скопирован.");
    } catch {
      toast.error("Не удалось скопировать промпт.");
    }
  };

  const handleOpenAiTool = async (url: string) => {
    try {
      await copyText(generated.prompt);
      toast.success("Промпт скопирован. Вставьте его в выбранный ИИ.");
    } catch {
      toast.message("Открыт внешний ИИ. Если нужно, скопируйте промпт вручную.");
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleGenerate = async () => {
    setHasGenerated(true);
    setIsGenerating(true);
    try {
      await upsertRemoteFeedbackForm({
        slug: generated.feedbackFormSlug,
        title: generated.feedbackFormTitle,
        link: generated.feedbackLink,
        qrUrl: generated.feedbackQrUrl,
        scenarioTitle: generated.title,
        cmd: values.cmd,
        direction: values.direction,
      });
      toast.success("Промпт и форма обратной связи подготовлены.");
    } catch {
      toast.message("Промпт создан, но сервер формы сейчас недоступен.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    setHasGenerated(true);
    if (isGuest) {
      toast.error("Роль «Гость» не может сохранять сценарии.");
      return;
    }
    const scenario = generatedResultToScenario(values, generated);
    saveStoredScenario(scenario);
    setIsSaving(true);
    try {
      await saveRemoteScenario(scenario);
      await upsertRemoteFeedbackForm({
        slug: generated.feedbackFormSlug,
        title: generated.feedbackFormTitle,
        link: generated.feedbackLink,
        qrUrl: generated.feedbackQrUrl,
        scenarioId: scenario.scenario_id,
        scenarioTitle: scenario.title,
        cmd: values.cmd,
        direction: values.direction,
      });
      toast.success("Сценарий сохранён в общий каталог и локальный репозиторий.");
    } catch {
      toast.message("Сценарий сохранён локально. Серверная БД сейчас недоступна.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    const content = [
      generated.title,
      "",
      generated.summary,
      "",
      "ПРОМПТ",
      generated.prompt,
      "",
      "ФОРМА ОБРАТНОЙ СВЯЗИ",
      generated.feedbackFormTitle,
      generated.feedbackLink,
      generated.feedbackQrUrl,
    ].join("\n");
    downloadFile("scenario-package.doc", content, "application/msword;charset=utf-8");
    toast.success("Пакет сценария скачан.");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />
      <main className="min-h-screen flex-1 lg:ml-64">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <section className="animate-reveal-up">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <div className="mb-2 flex items-center gap-2 text-primary">
                  <Sparkles className="h-5 w-5" />
                  <span className="text-sm font-medium">Конструктор сценариев</span>
                </div>
                <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">Новая версия конструктора</h1>
                <p className="text-sm text-muted-foreground">
                  Конструктор учитывает преамбулу, баланс направлений, вместимость залов, норматив персонала и форму обратной связи.
                </p>
              </div>

              <div className="rounded-xl border bg-card px-4 py-3 text-sm">
                <div className="flex items-center gap-2 font-medium text-foreground">
                  <Settings2 className="h-4 w-4" />
                  Активная роль: {roleLabel(config.currentRole)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {isGuest ? "Просмотр без сохранения" : isAdmin ? "Полный доступ" : "Создание и редактирование сценариев"}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
            <section className="rounded-2xl border bg-card p-5 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-foreground">Параметры сценария</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {config.constructorFields.preamble && (
                  <div className="space-y-2 md:col-span-2">
                    <Label>Типовая преамбула</Label>
                    <Select value={values.preambleId} onValueChange={(value) => updateValue("preambleId", value)}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Выберите преамбулу" /></SelectTrigger>
                      <SelectContent>
                        {config.preambles.map((preamble) => (
                          <SelectItem key={preamble.id} value={preamble.id}>{preamble.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Направление</Label>
                  <Select value={values.direction} onValueChange={(value) => updateValue("direction", value)}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите направление" /></SelectTrigger>
                    <SelectContent>
                      {activeDirections.map((direction) => (
                        <SelectItem key={direction.id} value={direction.name}>{direction.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Тема</Label>
                  <Select value={values.theme} onValueChange={(value) => updateValue("theme", value as ConstructorFormValues["theme"])}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите тему" /></SelectTrigger>
                    <SelectContent>
                      {constructorThemes.map((theme) => (
                        <SelectItem key={theme} value={theme}>{theme}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Округ</Label>
                  <Select value={values.district} onValueChange={(value) => updateValue("district", value as ConstructorFormValues["district"])}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите округ" /></SelectTrigger>
                    <SelectContent>
                      {constructorDistricts.map((district) => (
                        <SelectItem key={district} value={district}>{district}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>ЦМД</Label>
                  <Select value={values.cmd} onValueChange={(value) => updateValue("cmd", value)}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите ЦМД" /></SelectTrigger>
                    <SelectContent>
                      {(cmdByDistrict[values.district] || []).map((cmd) => (
                        <SelectItem key={cmd} value={cmd}>{cmd}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Зал и вместимость</Label>
                  <Select value={values.selectedHall} onValueChange={(value) => updateValue("selectedHall", value)}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите зал" /></SelectTrigger>
                    <SelectContent>
                      {getVenueRooms(values.cmd).map((room) => (
                        <SelectItem key={room.name} value={room.name}>{room.name} - {room.capacity} мест</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Тип мероприятия</Label>
                  <Select value={values.format} onValueChange={(value) => updateValue("format", value as ConstructorFormValues["format"])}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите формат" /></SelectTrigger>
                    <SelectContent>
                      {constructorFormats.map((format) => (
                        <SelectItem key={format} value={format}>{format}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Длительность</Label>
                  <Select value={values.duration} onValueChange={(value) => updateValue("duration", value as ConstructorFormValues["duration"])}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите длительность" /></SelectTrigger>
                    <SelectContent>
                      {constructorDurations.map((duration) => (
                        <SelectItem key={duration} value={duration}>{duration}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Количество участников</Label>
                  <Select value={values.participants} onValueChange={(value) => updateValue("participants", value as ConstructorFormValues["participants"])}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите объём" /></SelectTrigger>
                    <SelectContent>
                      {participantOptions.map((participant) => (
                        <SelectItem key={participant} value={participant}>{participant}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Цель мероприятия</Label>
                  <Select value={values.goal} onValueChange={(value) => updateValue("goal", value as ConstructorFormValues["goal"])}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Выберите цель" /></SelectTrigger>
                    <SelectContent>
                      {goalOptions.map((goal) => (
                        <SelectItem key={goal} value={goal}>{goal}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Аудитория</Label>
                  <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
                    {constructorAudiences.map((audience) => (
                      <label key={audience} className="flex items-center gap-2 text-sm text-foreground">
                        <Checkbox
                          checked={values.audiences.includes(audience)}
                          onCheckedChange={() => updateValue("audiences", toggleValue(values.audiences, audience) as ConstructorFormValues["audiences"])}
                        />
                        <span>{audience}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Ресурсы</Label>
                  <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
                    {resourceOptions.map((resource) => (
                      <label key={resource} className="flex items-center gap-2 text-sm text-foreground">
                        <Checkbox
                          checked={values.resources.includes(resource)}
                          onCheckedChange={() => updateValue("resources", toggleValue(values.resources, resource))}
                        />
                        <span>{resource}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Каналы привлечения</Label>
                  <Input value={values.channels} onChange={(event) => updateValue("channels", event.target.value)} className="h-11" />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Кастдев</Label>
                  <Textarea value={values.castdevDetails} onChange={(event) => updateValue("castdevDetails", event.target.value)} className="min-h-28" />
                </div>

                {values.theme === "Цифровая грамотность" && (
                  <div className="space-y-2 md:col-span-2">
                    <Label>Уровень цифровой подготовки</Label>
                    <Select value={values.skillLevel} onValueChange={(value) => updateValue("skillLevel", value)}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Уточните уровень" /></SelectTrigger>
                      <SelectContent>
                        {skillLevelOptions.map((level) => (
                          <SelectItem key={level} value={level}>{level}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2 md:col-span-2">
                  <Label>Описание цели мероприятия</Label>
                  <Textarea value={values.purposeDetails} onChange={(event) => updateValue("purposeDetails", event.target.value)} className="min-h-28" />
                </div>

                <div className="space-y-3 rounded-xl border p-4 md:col-span-2">
                  <Label>Дополнительные проверки</Label>
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <Checkbox checked={values.includeVideo} onCheckedChange={(checked) => updateValue("includeVideo", Boolean(checked))} />
                    <span>В сценарии есть кинопоказ / видео</span>
                  </label>
                  {values.includeVideo && (
                    <Select value={values.license} onValueChange={(value) => updateValue("license", value)}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Подтвердите лицензию" /></SelectTrigger>
                      <SelectContent>
                        {licenseOptions.map((license) => (
                          <SelectItem key={license} value={license}>{license}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <Checkbox checked={values.needsExclusive} onCheckedChange={(checked) => updateValue("needsExclusive", Boolean(checked))} />
                    <span>Формат отмечен как эксклюзивный / для избранных</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <Checkbox checked={values.flagshipVenue} onCheckedChange={(checked) => updateValue("flagshipVenue", Boolean(checked))} />
                    <span>Площадка относится к флагманским ЦМД</span>
                  </label>
                </div>

                <div className="rounded-xl border p-4 md:col-span-2 space-y-2">
                  <Label>Форма обратной связи</Label>
                  <p className="text-sm text-muted-foreground">
                    Ссылка и QR-код создаются автоматически после генерации промпта и появляются ниже в готовом блоке.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Button onClick={() => void handleGenerate()} disabled={isGenerating} className="h-11">
                  <Sparkles className="mr-2 h-4 w-4" />
                  {isGenerating ? "Генерируем..." : "Сгенерировать сценарий"}
                </Button>
              </div>
            </section>

            <section className="space-y-6">
              <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <h2 className="mb-3 text-lg font-semibold text-foreground">Контроль качества</h2>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between gap-3">
                    <span>Выбранный зал</span>
                    <span className="font-medium text-foreground">{selectedHall ? `${selectedHall.name} (${selectedHall.capacity})` : "не выбран"}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Норматив персонала</span>
                    <span className="font-medium text-foreground">{requiredStaff}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Направление</span>
                    <span className="font-medium text-foreground">{values.direction || "не указано"}</span>
                  </div>
                </div>
                {hallOverload && (
                  <Alert className="mt-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Предупреждение по вместимости</AlertTitle>
                    <AlertDescription>
                      Заявлено {participantsNumber} участников, а вместимость выбранного зала составляет {selectedHall?.capacity}.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <h2 className="mb-3 text-lg font-semibold text-foreground">Баланс направлений</h2>
                <div className="space-y-3">
                  {directionStats.map((item) => (
                    <div key={item.id} className="rounded-xl border p-4">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-foreground">{item.name}</span>
                        <span className="text-muted-foreground">{item.share}% при цели {item.targetPercent}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-foreground">Промпт генерации</h2>
                  <Button variant="outline" size="sm" onClick={() => void handleCopyPrompt()}>
                    <Copy className="mr-2 h-4 w-4" />
                    Скопировать
                  </Button>
                </div>
                <pre className="max-h-[24rem] overflow-auto whitespace-pre-wrap rounded-xl border bg-muted/20 p-4 font-sans text-sm leading-6 text-muted-foreground">
                  {generated.prompt}
                </pre>
                <div className="mt-4 space-y-2">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Открыть и вставить промпт в ИИ</div>
                  <div className="flex flex-wrap gap-2">
                    {aiTools.map((tool) => (
                      <Button key={tool.label} variant="outline" size="sm" onClick={() => void handleOpenAiTool(tool.url)}>
                        <ExternalLink className="mr-2 h-4 w-4" />
                        {tool.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {hasGenerated && (
                <>
                  {blockingIssues.length > 0 && (
                    <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5">
                      <h3 className="mb-3 text-base font-semibold text-rose-900">Блокировки перед сохранением</h3>
                      <div className="space-y-2">
                        {blockingIssues.map((issue) => (
                          <div key={issue} className="flex items-start gap-2 text-sm text-rose-950">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{issue}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {warnings.length > 0 && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
                      <h3 className="mb-3 text-base font-semibold text-amber-950">Предупреждения</h3>
                      <div className="space-y-2">
                        {warnings.map((warning) => (
                          <div key={warning} className="flex items-start gap-2 text-sm text-amber-950">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                            <span>{warning}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="mb-2 text-lg font-semibold text-foreground">{generated.title}</h2>
                    <p className="mb-4 text-sm text-muted-foreground">{generated.summary}</p>
                    <div className="space-y-3">
                      {generated.timeline.map((block) => (
                        <div key={`${block.time}-${block.title}`} className="rounded-xl border p-4">
                          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">{block.time}</div>
                          <div className="text-sm font-semibold text-foreground">{block.title}</div>
                          <div className="mt-1 text-sm text-muted-foreground">{block.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-foreground">
                      <Users className="h-4 w-4" />
                      Требования к площадке и команде
                    </h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>Зал: {values.selectedHall || "не выбран"}.</p>
                      <p>Вместимость: {generated.selectedHallCapacity || "не указана"}.</p>
                      <p>Норматив персонала: {generated.requiredStaffRange}.</p>
                    </div>
                  </div>

                  <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-2">
                      <QrCode className="h-4 w-4 text-primary" />
                      <h3 className="text-base font-semibold text-foreground">Форма обратной связи</h3>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label>Название формы</Label>
                          <Input readOnly value={generated.feedbackFormTitle} className="h-11" />
                        </div>
                        <div className="space-y-2">
                          <Label>Рабочая ссылка</Label>
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <Input readOnly value={generated.feedbackLink} className="h-11" />
                            <Button variant="outline" onClick={() => window.open(generated.feedbackLink, "_blank", "noopener,noreferrer")}>
                              <ExternalLink className="mr-2 h-4 w-4" />
                              Открыть
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="rounded-xl border bg-muted/20 p-4">
                        <img src={generated.feedbackQrUrl} alt="QR-код обратной связи" className="h-36 w-36 rounded-lg border object-cover" />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="flex flex-wrap gap-3">
                      <Button onClick={() => void handleSave()} disabled={isGuest || isSaving}>
                        <Save className="mr-2 h-4 w-4" />
                        {isSaving ? "Сохраняем..." : "Сохранить в репозиторий"}
                      </Button>
                      <Button variant="outline" onClick={handleDownload}>
                        <Download className="mr-2 h-4 w-4" />
                        Скачать пакет
                      </Button>
                    </div>
                  </div>

                  {blockingIssues.length === 0 && (
                    <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-900">
                      <div className="mb-2 flex items-center gap-2 font-medium">
                        <CheckCircle2 className="h-4 w-4" />
                      Сценарий можно сохранять
                      </div>
                      <p>Предупреждения не блокируют сохранение в каталог и БД.</p>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
