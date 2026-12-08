import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faBookmark,
  faChevronRight,
  faGear,
  faHeart,
  faMedal,
  faStar,
  faTags,
  faUserGroup,
} from "@fortawesome/free-solid-svg-icons";

import { catalog } from "../../data/catalog";
import { useCollection } from "../../store/collectionContext";
import { computeAchievements } from "../../utils/achievements";
import { CANS, pluralize } from "../../utils/collection";
import "./Stats.scss";

function useCollectionStats(items) {
  return useMemo(() => {
    const rated = items.filter((item) => item.rating > 0);
    const totalCans = items.reduce(
      (sum, item) => sum + (item.timesDrunk || 0),
      0,
    );
    const caffeine = items.reduce(
      (sum, item) =>
        sum + (Number(item.caffeine) || 0) * (item.timesDrunk || 0),
      0,
    );

    const brandMap = new Map();
    items.forEach((item) => {
      if (!item.brand) return;
      const entry = brandMap.get(item.brand) ?? {
        count: 0,
        ratingSum: 0,
        rated: 0,
      };
      entry.count += 1;
      if (item.rating) {
        entry.ratingSum += item.rating;
        entry.rated += 1;
      }
      brandMap.set(item.brand, entry);
    });
    const brands = [...brandMap.entries()]
      .map(([name, { count, ratingSum, rated: ratedCount }]) => ({
        name,
        count,
        avg: ratedCount ? ratingSum / ratedCount : 0,
      }))
      .sort((a, b) => b.count - a.count || b.avg - a.avg);

    const distribution = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: rated.filter((item) => item.rating === stars).length,
    }));

    return {
      total: items.length,
      favorites: items.filter((item) => item.favorite).length,
      avgRating: rated.length
        ? (
            rated.reduce((sum, item) => sum + item.rating, 0) / rated.length
          ).toFixed(1)
        : "—",
      totalCans,
      caffeineGrams: (caffeine / 1000).toFixed(1),
      brands,
      maxBrand: Math.max(1, ...brands.map((b) => b.count)),
      distribution,
      maxDistribution: Math.max(1, ...distribution.map((d) => d.count)),
    };
  }, [items]);
}

// Уровень коллекционера растёт с количеством вкусов.
const LEVELS = [
  { from: 0, title: "Новичок" },
  { from: 5, title: "Любитель" },
  { from: 15, title: "Знаток" },
  { from: 30, title: "Эксперт" },
  { from: 60, title: "Гуру энергетиков" },
];

function Stats() {
  const { items, wishlist, imports, findOwned } = useCollection();
  const catalogOwned = catalog.filter((entry) =>
    findOwned({ name: entry.name, catalogId: entry.id }),
  ).length;
  const sections = [
    {
      to: "/favorite",
      icon: faHeart,
      label: "Избранное",
      meta: items.filter((i) => i.favorite).length,
      tone: "heart",
    },
    {
      to: "/wishlist",
      icon: faBookmark,
      label: "Хочу попробовать",
      meta: wishlist.length,
      tone: "heart",
    },
    {
      to: "/catalog",
      icon: faBookOpen,
      label: "База энергетиков",
      meta: `${catalogOwned}/${catalog.length}`,
    },
    {
      to: "/friends",
      icon: faUserGroup,
      label: "Коллекции друзей",
      meta: imports.length,
      tone: "foreign",
    },
    { to: "/settings", icon: faGear, label: "Настройки", meta: "" },
  ];
  const stats = useCollectionStats(items);
  const achievements = useMemo(() => computeAchievements(items), [items]);
  const doneCount = achievements.filter((a) => a.done).length;

  const levelIndex = LEVELS.findLastIndex((level) => stats.total >= level.from);
  const level = LEVELS[levelIndex];
  const nextLevel = LEVELS[levelIndex + 1];
  const levelProgress = nextLevel
    ? ((stats.total - level.from) / (nextLevel.from - level.from)) * 100
    : 100;

  return (
    <div className="page stats-page">
      <header className="stats-header">
        <div>
          <h1 className="page-title">Профиль</h1>
          <p className="page-subtitle">Статистика и достижения</p>
        </div>
        <Link to="/settings" className="stats-settings" aria-label="Настройки">
          <FontAwesomeIcon icon={faGear} />
        </Link>
      </header>

      <section className="level-card">
        <div className="level-badge">{levelIndex + 1}</div>
        <div className="level-info">
          <p className="level-caption">Уровень коллекционера</p>
          <p className="level-title">{level.title}</p>
          <div className="level-track">
            <span
              className="level-fill"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
          <p className="level-next">
            {nextLevel
              ? `Ещё ${nextLevel.from - stats.total} ${pluralize(nextLevel.from - stats.total, ["вкус", "вкуса", "вкусов"])} до «${nextLevel.title}»`
              : "Максимальный уровень!"}
          </p>
        </div>
      </section>

      <nav className="profile-sections" aria-label="Разделы">
        {sections.map(({ to, icon, label, meta, tone }) => (
          <Link key={to} to={to} className={`profile-section ${tone ?? ""}`}>
            <span className="profile-section-icon">
              <FontAwesomeIcon icon={icon} />
            </span>
            <span className="profile-section-label">{label}</span>
            {meta !== "" && (
              <span className="profile-section-meta">{meta}</span>
            )}
            <FontAwesomeIcon
              icon={faChevronRight}
              className="profile-section-chevron"
            />
          </Link>
        ))}
      </nav>

      <section className="stat-grid">
        <div className="stat-tile">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">
            {pluralize(stats.total, ["вкус", "вкуса", "вкусов"])} попробовано
          </span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{stats.brands.length}</span>
          <span className="stat-label">
            {pluralize(stats.brands.length, ["бренд", "бренда", "брендов"])}
          </span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{stats.totalCans}</span>
          <span className="stat-label">
            {pluralize(stats.totalCans, CANS)} выпито
          </span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">
            {stats.caffeineGrams}
            <small> г</small>
          </span>
          <span className="stat-label">кофеина всего</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value stat-star">★ {stats.avgRating}</span>
          <span className="stat-label">средняя оценка</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value stat-heart">♥ {stats.favorites}</span>
          <span className="stat-label">в избранном</span>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">
          <FontAwesomeIcon icon={faMedal} /> Достижения
          <span className="card-counter">
            {doneCount} / {achievements.length}
          </span>
        </h2>
        <ul className="achievements">
          {achievements.map((a) => (
            <li key={a.id} className={`achievement ${a.done ? "done" : ""}`}>
              <span className="achievement-icon">{a.emoji}</span>
              <span className="achievement-info">
                <span className="achievement-title">{a.title}</span>
                <span className="achievement-text">{a.text}</span>
                {!a.done && (
                  <span className="achievement-track">
                    <span style={{ width: `${(a.value / a.goal) * 100}%` }} />
                  </span>
                )}
              </span>
              <span className="achievement-progress">
                {a.done ? "✓" : `${a.value}/${a.goal}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="stats-columns">
        {stats.distribution.some((d) => d.count) && (
          <section className="card">
            <h2 className="card-title">
              <FontAwesomeIcon icon={faStar} /> Оценки
            </h2>
            <ul className="bars">
              {stats.distribution.map(({ stars, count }) => (
                <li key={stars} className="bar-row">
                  <span className="bar-label">{stars} ★</span>
                  <span className="bar-track">
                    <span
                      className="bar-fill"
                      style={{
                        width: `${(count / stats.maxDistribution) * 100}%`,
                      }}
                    />
                  </span>
                  <span className="bar-count">{count}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {stats.brands.length > 0 && (
          <section className="card">
            <h2 className="card-title">
              <FontAwesomeIcon icon={faTags} /> Бренды
            </h2>
            <ul className="brand-list">
              {stats.brands.map(({ name, count, avg }) => (
                <li key={name}>
                  <span className="brand-row">
                    <span className="brand-name">{name}</span>
                    <span className="brand-meta">
                      {count} шт.{avg ? ` · ★ ${avg.toFixed(1)}` : ""}
                    </span>
                  </span>
                  <span className="brand-bar">
                    <span
                      style={{ width: `${(count / stats.maxBrand) * 100}%` }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export default Stats;
