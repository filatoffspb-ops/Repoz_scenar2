export interface HallInfo {
  name: string;
  capacity: number;
}

const averageHalls: HallInfo[] = [
  { name: "Актовый зал", capacity: 50 },
  { name: "Медиагостиная", capacity: 8 },
  { name: "Мастерская", capacity: 10 },
  { name: "Тихая гостиная", capacity: 8 },
  { name: "Шумная гостиная", capacity: 10 },
  { name: "Спортзал", capacity: 10 },
  { name: "Тренажерный зал", capacity: 6 },
  { name: "Кулинарная студия", capacity: 8 },
  { name: "Кафе", capacity: 12 },
];

const exactHallCapacities: Record<string, HallInfo[]> = {
  "ЦМД Новокосино": [
    { name: "Актовый зал", capacity: 130 },
    { name: "Медиагостиная", capacity: 14 },
    { name: "Мастерская 1", capacity: 13 },
    { name: "Мастерская 2", capacity: 10 },
    { name: "Тихая гостиная", capacity: 13 },
    { name: "Шумная гостиная", capacity: 22 },
    { name: "Спортзал 1", capacity: 12 },
    { name: "Спортзал 2", capacity: 8 },
    { name: "Тренажерный зал", capacity: 6 },
    { name: "Кулинарная студия", capacity: 15 },
    { name: "Кафе", capacity: 24 },
  ],
  "ЦМД Гольяново": [
    { name: "Актовый зал", capacity: 60 },
    { name: "Медиагостиная", capacity: 10 },
    { name: "Мастерская 1", capacity: 10 },
    { name: "Мастерская 2", capacity: 15 },
    { name: "Тихая гостиная", capacity: 10 },
    { name: "Шумная гостиная", capacity: 15 },
    { name: "Спортзал 1", capacity: 12 },
    { name: "Спортзал 2", capacity: 10 },
    { name: "Тренажерный зал", capacity: 8 },
    { name: "Кулинарная студия", capacity: 8 },
    { name: "Кафе", capacity: 15 },
    { name: "Танцевальный зал", capacity: 15 },
  ],
  "ЦМД Измайлово": [
    { name: "Актовый зал", capacity: 120 },
    { name: "Медиагостиная", capacity: 12 },
    { name: "Мастерская 1", capacity: 20 },
    { name: "Мастерская 2", capacity: 15 },
    { name: "Тихая гостиная", capacity: 9 },
    { name: "Шумная гостиная", capacity: 18 },
    { name: "Спортзал 1", capacity: 4 },
    { name: "Спортзал 2", capacity: 13 },
    { name: "Тренажерный зал", capacity: 6 },
    { name: "Кулинарная студия", capacity: 8 },
    { name: "Кафе", capacity: 20 },
  ],
  "ЦМД Сокольники": [
    { name: "Актовый зал", capacity: 60 },
    { name: "Медиагостиная 1", capacity: 10 },
    { name: "Медиагостиная 2", capacity: 12 },
    { name: "Мастерская 1", capacity: 25 },
    { name: "Тихая гостиная", capacity: 15 },
    { name: "Шумная гостиная", capacity: 20 },
    { name: "Спортзал 1", capacity: 12 },
    { name: "Тренажерный зал", capacity: 5 },
    { name: "Кулинарная студия", capacity: 10 },
    { name: "Кафе", capacity: 22 },
  ],
  "ЦМД Хамовники": [
    { name: "Актовый зал", capacity: 40 },
    { name: "Медиагостиная 1", capacity: 10 },
    { name: "Медиагостиная 2", capacity: 10 },
    { name: "Мастерская 1", capacity: 10 },
    { name: "Мастерская 2", capacity: 8 },
    { name: "Мастерская 3", capacity: 10 },
    { name: "Тихая гостиная", capacity: 10 },
    { name: "Шумная гостиная", capacity: 15 },
    { name: "Спортзал", capacity: 10 },
    { name: "Тренажерный зал", capacity: 4 },
    { name: "Кулинарная студия", capacity: 15 },
    { name: "Кафе", capacity: 15 },
  ],
};

export function getHallsForCmd(cmd: string) {
  return exactHallCapacities[cmd] ?? averageHalls;
}

export function getHallCapacity(cmd: string, hallName: string) {
  return getHallsForCmd(cmd).find((hall) => hall.name === hallName)?.capacity ?? null;
}
