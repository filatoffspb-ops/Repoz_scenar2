import { Audience, District, Duration, Format, Scenario } from "./types";
import { AppConfig } from "@/lib/appConfig";
import { getVenueRooms } from "./venues";

export const constructorDistricts: District[] = [
  "ЦАО",
  "САО",
  "СВАО",
  "ВАО",
  "ЮВАО",
  "ЮАО",
  "ЮЗАО",
  "ЗАО",
  "СЗАО",
  "ТиНАО",
];

export const cmdByDistrict: Record<District, string[]> = {
  "ЦАО": ["ЦМД Тверской", "ЦМД Арбат", "ЦМД Хамовники"],
  "САО": ["ЦМД Аэропорт", "ЦМД Ховрино", "ЦМД Беговой"],
  "СВАО": ["ЦМД Бибирево", "ЦМД Марфино", "ЦМД Отрадное"],
  "ВАО": ["ЦМД Сокольники", "ЦМД Измайлово", "ЦМД Гольяново", "ЦМД Новокосино", "ЦМД Перово"],
  "ЮВАО": ["ЦМД Марьино", "ЦМД Люблино", "ЦМД Кузьминки"],
  "ЮАО": ["ЦМД Орехово-Борисово", "ЦМД Нагатино", "ЦМД Даниловский"],
  "ЮЗАО": ["ЦМД Гагаринский", "ЦМД Ясенево", "ЦМД Зюзино"],
  "ЗАО": ["ЦМД Кунцево", "ЦМД Раменки", "ЦМД Фили-Давыдково"],
  "СЗАО": ["ЦМД Щукино", "ЦМД Строгино", "ЦМД Хорошево-Мневники"],
  "ТиНАО": ["ЦМД Троицк", "ЦМД Московский", "ЦМД Коммунарка"],
  "Городской / сетевой": [],
  "Универсальный": [],
};

export const constructorThemes = [
  "Здоровье",
  "Культура",
  "Образование",
  "Спорт",
  "Сезонные мероприятия",
  "Творчество",
  "Цифровая грамотность",
  "Бизнес/Предпринимательство",
  "Традиции",
] as const;

export const constructorAudiences: Audience[] = [
  "Нянечки",
  "Дачники",
  "Продвинутые/Хакеры",
  "Домоседы",
  "Активные участники",
  "Спортивные",
  "Рукодельницы",
  "Бильярдисты",
  "Шахматисты",
  "55+",
  "Все",
];

export const constructorFormats: Format[] = [
  "Лекция",
  "Практикум",
  "Дискуссия",
  "Клуб / сообщество",
  "Мастер-класс",
  "Игра / квиз",
  "Экскурсия / выезд",
  "Смешанный формат",
  "Онлайн",
  "Гибрид",
];

export const constructorDurations: Duration[] = [
  "До 30 минут",
  "30-60 минут",
  "60-90 минут",
  "90-120 минут",
  "2-3 часа",
  "Серия / курс",
];

export const resourceOptions = [
  "РПЦ",
  "банки",
  "МФЦ",
  "партнерская организация",
  "внешний спикер",
] as const;

export const participantOptions = ["5", "15", "25", "40", "60", "80+"] as const;

export const goalOptions = [
  "Традиции",
  "Эмоциональный обмен",
  "Образование",
  "Монетизация",
  "Социализация",
] as const;

export const skillLevelOptions = [
  "Нейросети для продвинутых",
  "Основы для начинающих",
] as const;

export const licenseOptions = ["ОККО", "Мосфильм"] as const;

export interface ConstructorFormValues {
  district: District;
  cmd: string;
  theme: (typeof constructorThemes)[number] | "";
  audiences: Audience[];
  format: Format | "";
  duration: Duration | "";
  resources: string[];
  participants: (typeof participantOptions)[number] | "";
  goal: (typeof goalOptions)[number] | "";
  purposeDetails: string;
  channels: string;
  castdevDetails: string;
  needsExclusive: boolean;
  flagshipVenue: boolean;
  includeVideo: boolean;
  license: string;
  skillLevel: string;
  direction: string;
  preambleId: string;
  selectedHall: string;
  feedbackLink: string;
  feedbackQrUrl: string;
}

export interface ScenarioTimelineBlock {
  time: string;
  title: string;
  description: string;
  format: string;
}

export interface GeneratedScenarioResult {
  prompt: string;
  title: string;
  summary: string;
  warnings: string[];
  blockingIssues: string[];
  timeline: ScenarioTimelineBlock[];
  resources: string[];
  feedbackLink: string;
  feedbackQrUrl: string;
  feedbackFormTitle: string;
  feedbackFormSlug: string;
  finalFormat: string;
  selectedHallCapacity: number;
  requiredStaffRange: string;
  resolvedTheme: string;
}

export const constructorDefaults: ConstructorFormValues = {
  district: "ЦАО",
  cmd: "ЦМД Тверской",
  theme: "",
  audiences: ["55+"],
  format: "",
  duration: "",
  resources: [],
  participants: "",
  goal: "",
  purposeDetails: "",
  channels: "",
  castdevDetails: "",
  needsExclusive: false,
  flagshipVenue: false,
  includeVideo: false,
  license: "",
  skillLevel: "",
  direction: "",
  preambleId: "",
  selectedHall: "",
  feedbackLink: "",
  feedbackQrUrl: "",
};

const durationToMinutes: Record<Duration, number> = {
  "До 30 минут": 30,
  "30-60 минут": 60,
  "60-90 минут": 90,
  "90-120 минут": 120,
  "2-3 часа": 180,
  "Серия / курс": 180,
  "Целый день": 480,
};

const participantsToNumber: Record<(typeof participantOptions)[number], number> = {
  "5": 5,
  "15": 15,
  "25": 25,
  "40": 40,
  "60": 60,
  "80+": 80,
};

function formatTime(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60).toString().padStart(2, "0");
  const mins = (totalMinutes % 60).toString().padStart(2, "0");
  return `${hours}:${mins}`;
}

function addTimedBlock(
  blocks: ScenarioTimelineBlock[],
  startMinutes: number,
  durationMinutes: number,
  title: string,
  description: string,
  format: string,
) {
  const end = startMinutes + durationMinutes;
  blocks.push({
    time: `${formatTime(startMinutes)}-${formatTime(end)}`,
    title,
    description,
    format,
  });
  return end;
}

function resolveHallCapacity(values: ConstructorFormValues) {
  const selected = getVenueRooms(values.cmd).find((room) => room.name === values.selectedHall);
  return selected?.capacity ?? 0;
}

function resolveParticipants(values: ConstructorFormValues) {
  return values.participants ? participantsToNumber[values.participants] : 0;
}

function buildRequiredStaffRange(participants: number) {
  if (!participants) return "Не рассчитано";
  return `${Math.ceil(participants / 20)}-${Math.ceil(participants / 15)} сотрудников`;
}

function resolvePreambleText(values: ConstructorFormValues, config: AppConfig) {
  const selected = config.preambles.find((item) => item.id === values.preambleId);
  return selected?.description ?? "Без типовой преамбулы.";
}

function resolvePreambleTitle(values: ConstructorFormValues, config: AppConfig) {
  const selected = config.preambles.find((item) => item.id === values.preambleId);
  return selected?.title ?? "Типовая преамбула не выбрана";
}

function buildPreambleIntegration(values: ConstructorFormValues, config: AppConfig) {
  const title = resolvePreambleTitle(values, config);
  const text = resolvePreambleText(values, config);

  return [
    `Опорная преамбула: ${title}.`,
    text,
    values.purposeDetails ? `Локальная цель площадки: ${values.purposeDetails}.` : "",
    values.castdevDetails ? `Кастдев и инсайты аудитории: ${values.castdevDetails}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function buildImmutablePrompt(config: AppConfig) {
  return [
    config.immutablePrompt.greeting,
    config.immutablePrompt.longevityMessage,
    config.immutablePrompt.socialQrMessage,
    `Сквозные темы года: ${config.immutablePrompt.yearlyThemes.join(", ")}.`,
  ].join(" ");
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function hashString(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash).toString(36);
}

function buildFeedbackArtifacts(values: ConstructorFormValues, resolvedTheme: string) {
  const seed = [values.district, values.cmd, resolvedTheme, values.direction || "scenario"].join("|");
  const slugBase = slugify(`${resolvedTheme} ${values.cmd}`) || "scenario-feedback";
  const feedbackFormSlug = `${slugBase}-${hashString(seed)}`.slice(0, 64);
  const feedbackLink = `https://repoz2.3321616.ru/forms/${feedbackFormSlug}`;
  const feedbackFormTitle = `Анкета ОС: ${resolvedTheme} / ${values.cmd}`;
  const feedbackQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(feedbackLink)}`;

  return { feedbackLink, feedbackQrUrl, feedbackFormTitle, feedbackFormSlug };
}

export function buildScenarioPrompt(values: ConstructorFormValues, resultFormat: string, config: AppConfig) {
  const resolvedTheme =
    values.theme === "Бизнес/Предпринимательство" ? "Клуб мастеров" : values.theme || "Новая тема";
  const feedbackArtifacts = buildFeedbackArtifacts(values, resolvedTheme);

  return [
    "Сформируй сценарий для Репозитория ГОС 2.0 по параметрам:",
    `Преамбула: ${resolvePreambleText(values, config)}`,
    buildImmutablePrompt(config),
    `Округ: ${values.district}.`,
    `ЦМД: ${values.cmd}.`,
    `Зал: ${values.selectedHall || "не выбран"}.`,
    `Тема: ${resolvedTheme}.`,
    `Направление: ${values.direction}.`,
    `Аудитория: ${values.audiences.join(", ")}.`,
    `Формат: ${resultFormat}.`,
    `Длительность: ${values.duration}.`,
    `Ресурсы: ${values.resources.length > 0 ? values.resources.join(", ") : "не указаны"}.`,
    `Количество участников: ${values.participants || "не указано"}.`,
    `Цель: ${values.goal}.`,
    `Каналы привлечения: ${values.channels || "не указаны"}.`,
    values.skillLevel ? `Уровень цифровой подготовки: ${values.skillLevel}.` : "",
    `Кастдев: ${values.castdevDetails}.`,
    `Индивидуальная форма обратной связи: ${feedbackArtifacts.feedbackFormTitle}.`,
    `Ссылка формы обратной связи: ${feedbackArtifacts.feedbackLink}.`,
    `QR-код формы обратной связи: ${feedbackArtifacts.feedbackQrUrl}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function generateScenario(values: ConstructorFormValues, config: AppConfig): GeneratedScenarioResult {
  const warnings: string[] = [];
  const finalFormat = values.format || "Смешанный формат";
  let resolvedTheme = values.theme || "Новая тема";

  if (!values.direction) warnings.push("Направление не указано, сценарий сохранится как черновик без балансировки.");
  if (!values.castdevDetails.trim()) warnings.push("Кастдев не заполнен, добавьте его позже для методической доработки.");
  if (!values.selectedHall) warnings.push("Зал не выбран, требования к площадке будут неполными.");

  if (values.theme === "Бизнес/Предпринимательство") {
    warnings.push("Тема «Бизнес/Предпринимательство» автоматически переводится в формат «Клуб мастеров».");
    resolvedTheme = "Клуб мастеров";
  }

  if (finalFormat === "Лекция" && values.selectedHall.toLowerCase().includes("тренажерный зал")) {
    warnings.push("Проверьте формат: лекция в тренажерном зале может быть неудобна для участников.");
  }

  if (values.includeVideo && !values.license) {
    warnings.push("Для кинопоказа или видео укажите лицензию перед публичным запуском.");
  }

  if (values.needsExclusive && values.flagshipVenue) {
    warnings.push("Формат отмечен как эксклюзивный: проверьте открытость участия для флагманской площадки.");
  }

  if (values.theme === "Цифровая грамотность" && !values.skillLevel) {
    warnings.push("Для цифровой грамотности желательно указать уровень подготовки аудитории.");
  }

  const hallCapacity = resolveHallCapacity(values);
  const participants = resolveParticipants(values);
  const requiredStaffRange = buildRequiredStaffRange(participants);
  const feedbackArtifacts = buildFeedbackArtifacts(values, resolvedTheme);

  if (hallCapacity && participants > hallCapacity) {
    warnings.push(`Заявлено ${participants} участников при вместимости зала ${hallCapacity}.`);
  }

  if (participants >= 80) {
    warnings.push("При 80+ участниках и команде из 5 сотрудников возникает риск перегрузки.");
  }

  if (!values.channels.trim()) {
    warnings.push("Не указаны каналы привлечения, возможен слабый набор.");
  }

  if (values.resources.includes("РПЦ")) {
    warnings.push("Проверьте нейтральность подачи и комфортную модерацию обсуждения.");
  }

  const timeline: ScenarioTimelineBlock[] = [];
  let cursor = 12 * 60;
  const totalMinutes = values.duration ? durationToMinutes[values.duration] : 120;

  cursor = addTimedBlock(
    timeline,
    cursor,
    15,
    "Открытие программы",
    "Приветственное слово руководителя, миссия проекта, рамка встречи.",
    "Вводный блок",
  );

  cursor = addTimedBlock(
    timeline,
    cursor,
    20,
    "Преамбула и локальная адаптация",
    buildPreambleIntegration(values, config),
    "Содержательный блок",
  );

  cursor = addTimedBlock(
    timeline,
    cursor,
    Math.min(50, Math.floor(totalMinutes * 0.4)),
    "Основной модуль",
    `Раскрытие темы «${resolvedTheme}» в формате «${finalFormat}» с обязательными элементами выбранной преамбулы.`,
    finalFormat,
  );

  cursor = addTimedBlock(
    timeline,
    cursor,
    25,
    "Практический блок",
    "Участники выполняют прикладное задание и фиксируют результат.",
    "Практикум",
  );

  addTimedBlock(
    timeline,
    cursor,
    15,
    "Финал и обратная связь",
    "Подведение итогов, QR-код на соцсети и форма обратной связи.",
    "Рефлексия",
  );

  const resources = [
    "Проектор",
    "Стулья",
    "Раздаточные материалы",
    ...values.resources,
  ];
  if (values.includeVideo && values.license) resources.push(`Лицензия: ${values.license}`);
  resources.push("QR-код формы обратной связи");
  resources.push(feedbackArtifacts.feedbackFormTitle);

  return {
    prompt: buildScenarioPrompt(values, finalFormat, config),
    title: `${resolvedTheme} для ${values.cmd}`,
    summary: `Сценарий для ${values.cmd} по направлению «${values.direction}» с аудиторией ${values.audiences.join(", ")} и форматом «${finalFormat}».`,
    warnings,
    blockingIssues: [],
    timeline,
    resources: Array.from(new Set(resources)),
    feedbackLink: feedbackArtifacts.feedbackLink,
    feedbackQrUrl: feedbackArtifacts.feedbackQrUrl,
    feedbackFormTitle: feedbackArtifacts.feedbackFormTitle,
    feedbackFormSlug: feedbackArtifacts.feedbackFormSlug,
    finalFormat,
    selectedHallCapacity: hallCapacity,
    requiredStaffRange,
    resolvedTheme,
  };
}

export function generatedResultToScenario(values: ConstructorFormValues, result: GeneratedScenarioResult): Scenario {
  const now = new Date();
  const isoDate = now.toISOString();
  const idSeed = [
    values.district,
    values.cmd,
    result.resolvedTheme,
    values.direction || "scenario",
    result.feedbackFormSlug,
  ].join("|");
  const id = `GC-${hashString(idSeed).slice(0, 8).toUpperCase()}`;
  const participants = values.participants ? participantsToNumber[values.participants] : 25;

  return {
    scenario_id: id,
    title: result.title,
    summary: result.summary,
    format: [result.finalFormat as Format],
    district: [values.district],
    audience: values.audiences,
    duration: (values.duration || "60-90 минут") as Duration,
    goal: values.goal || "Социализация",
    scenario_plan: result.timeline
      .map((block, index) => `${index + 1}. ${block.time} - ${block.title}: ${block.description}`)
      .join("\n"),
    resources: result.resources,
    space_requirements: `${values.cmd}, зал «${values.selectedHall || "не выбран"}», вместимость ${result.selectedHallCapacity || "не указана"}.`,
    participants_min: Math.max(5, Math.floor(participants * 0.6)),
    participants_max: participants,
    host_level: "средний",
    host_role: "Ведущий конструктора сценариев",
    readiness_status: "Пилотирован",
    owner: values.cmd,
    version: "0.2.0",
    updated_at: isoDate,
    tags: [result.resolvedTheme, values.direction, values.district, "конструктор"],
    seasonality: "Круглый год",
    online_offline: "офлайн",
    cost_level: "средняя",
    quality_metrics: {
      methodological_readiness: {
        score: 4,
        comment: "Сценарий собран через обновлённый конструктор.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
      clarity_for_host: {
        score: 4,
        comment: "Есть структура, требования к залу и feedback-блок.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
      scalability: {
        score: 4,
        comment: "Можно адаптировать под другие ЦМД.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
      district_adaptability: {
        score: 4,
        comment: "Привязан к выбранному округу и площадке.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
      audience_engagement: {
        score: 4,
        comment: "Учитывается выбранная аудитория и кастдев.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
      resource_accessibility: {
        score: 4,
        comment: "Указаны ресурсы и зал.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
      practice_confirmed: {
        score: 2,
        comment: "Требует фактической апробации.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
      topic_relevance: {
        score: 4,
        comment: "Тема выведена из формы и преамбулы.",
        date: isoDate,
        evaluator: "Конструктор сценариев",
      },
    },
    quality_flags: {
      piloted: true,
      scaled: false,
      needs_refinement: true,
      needs_local_adaptation: false,
      recommended_for_flagships: false,
    },
    changelog: [
      {
        version: "0.2.0",
        date: isoDate,
        author: "Конструктор сценариев",
        changes: "Создан сценарий через обновлённый конструктор с feedback и направлением.",
        reason: "Новая генерация по форме пользователя",
        needs_review: true,
      },
    ],
    conducted_at: [],
    adaptations: [
      `Преамбула: ${values.preambleId || "не выбрана"}.`,
      `Кастдев: ${values.castdevDetails}.`,
      `Направление: ${values.direction}.`,
      `Зал: ${values.selectedHall || "не выбран"} (${result.selectedHallCapacity || "?"} мест).`,
      `Норматив персонала: ${result.requiredStaffRange}.`,
      `Каналы привлечения: ${values.channels || "не указаны"}.`,
      `Prompt: ${result.prompt}`,
      `Форма обратной связи: ${result.feedbackFormTitle}.`,
      `Обратная связь: ${result.feedbackLink || "не указана"}`,
    ],
    direction: values.direction,
    preambleId: values.preambleId,
    feedbackLink: result.feedbackLink,
    feedbackQrUrl: result.feedbackQrUrl,
    feedbackFormTitle: result.feedbackFormTitle,
    feedbackFormSlug: result.feedbackFormSlug,
    selectedHall: values.selectedHall,
    hallCapacity: result.selectedHallCapacity,
    castdev: values.castdevDetails,
  };
}
