// Достижения считаются на лету из коллекции — хранить ничего не нужно.

const isOwnPhoto = (item) => item.image && !item.image.startsWith("asset:");

export const ACHIEVEMENTS = [
  {
    id: "first",
    emoji: "🥤",
    title: "Первый глоток",
    text: "Добавить первый энергетик",
    goal: 1,
    value: (s) => s.total,
  },
  {
    id: "taster",
    emoji: "👅",
    title: "Дегустатор",
    text: "Попробовать 10 вкусов",
    goal: 10,
    value: (s) => s.total,
  },
  {
    id: "collector",
    emoji: "🏆",
    title: "Коллекционер",
    text: "Собрать 25 вкусов",
    goal: 25,
    value: (s) => s.total,
  },
  {
    id: "legend",
    emoji: "👑",
    title: "Легенда",
    text: "Собрать 50 вкусов",
    goal: 50,
    value: (s) => s.total,
  },
  {
    id: "brands",
    emoji: "🗺️",
    title: "Охотник за брендами",
    text: "Попробовать 5 разных брендов",
    goal: 5,
    value: (s) => s.brands,
  },
  {
    id: "critic",
    emoji: "⭐",
    title: "Критик",
    text: "Оценить 10 энергетиков",
    goal: 10,
    value: (s) => s.rated,
  },
  {
    id: "lover",
    emoji: "❤️",
    title: "Есть любимчики",
    text: "Добавить 5 в избранное",
    goal: 5,
    value: (s) => s.favorites,
  },
  {
    id: "healthy",
    emoji: "🥗",
    title: "Без сахара",
    text: "Попробовать 5 энергетиков без сахара",
    goal: 5,
    value: (s) => s.sugarFree,
  },
  {
    id: "photographer",
    emoji: "📸",
    title: "Фотограф",
    text: "Добавить 5 своих фото",
    goal: 5,
    value: (s) => s.photos,
  },
  {
    id: "fan",
    emoji: "⚡",
    title: "Заряженный",
    text: "Выпить 50 банок",
    goal: 50,
    value: (s) => s.cans,
  },
  {
    id: "writer",
    emoji: "✍️",
    title: "Обозреватель",
    text: "Написать 5 заметок о вкусе",
    goal: 5,
    value: (s) => s.notes,
  },
];

export function computeAchievements(items) {
  const stats = {
    total: items.length,
    brands: new Set(items.map((item) => item.brand).filter(Boolean)).size,
    rated: items.filter((item) => item.rating > 0).length,
    favorites: items.filter((item) => item.favorite).length,
    sugarFree: items.filter((item) => item.sugarFree).length,
    photos: items.filter(isOwnPhoto).length,
    cans: items.reduce((sum, item) => sum + (item.timesDrunk || 0), 0),
    notes: items.filter((item) => item.note?.trim()).length,
  };
  return ACHIEVEMENTS.map((achievement) => {
    const value = Math.min(achievement.value(stats), achievement.goal);
    return { ...achievement, value, done: value >= achievement.goal };
  });
}
