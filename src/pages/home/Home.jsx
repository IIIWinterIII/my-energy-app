import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faBookmark,
  faBoxOpen,
  faGear,
  faUserGroup,
  faLayerGroup,
  faMagnifyingGlass,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";

import Search from "./components/search/Search";
import CarouselTopHome from "./components/carousel_top_home/CarouselTopHome";
import AllProductsFeed from "./components/all_products_feed/AllProductsFeed";
import DailyPick from "./components/daily_pick/DailyPick";
import { useCollection } from "../../store/collectionContext";
import { useSessionState } from "../../hooks/useSessionState";
import {
  getBrands,
  matchesQuery,
  pluralize,
  sortItems,
} from "../../utils/collection";
import "./Home.scss";

const FILTERS = {
  all: () => true,
  favorite: (item) => item.favorite,
  sugarFree: (item) => item.sugarFree,
  unrated: (item) => !item.rating,
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Доброй ночи";
  if (hour < 12) return "Доброе утро";
  if (hour < 18) return "Добрый день";
  return "Добрый вечер";
}

function Home() {
  const { items, wishlist, imports, settings, updateSettings } =
    useCollection();
  const [query, setQuery] = useSessionState("home:query", "");
  const [filter, setFilter] = useSessionState("home:filter", "all");
  const [brand, setBrand] = useSessionState("home:brand", "");

  const visible = useMemo(() => {
    const filtered = items.filter(
      (item) =>
        (FILTERS[filter] ?? FILTERS.all)(item) &&
        (!brand || item.brand === brand) &&
        matchesQuery(item, query),
    );
    return sortItems(filtered, settings.sort);
  }, [items, filter, brand, query, settings.sort]);

  const favorites = useMemo(
    () =>
      sortItems(
        items.filter((item) => item.favorite),
        "rating",
      ),
    [items],
  );

  const summary = useMemo(() => {
    const rated = items.filter((item) => item.rating > 0);
    return {
      brands: getBrands(items).length,
      avg: rated.length
        ? (
            rated.reduce((sum, item) => sum + item.rating, 0) / rated.length
          ).toFixed(1)
        : null,
      cans: items.reduce((sum, item) => sum + (item.timesDrunk || 0), 0),
    };
  }, [items]);

  const isFiltering = Boolean(query) || filter !== "all" || Boolean(brand);

  const resetFilters = () => {
    setQuery("");
    setFilter("all");
    setBrand("");
  };

  return (
    <div className="page home-page">
      <header className="home-header">
        <div>
          <p className="home-greeting">{greeting()} 👋</p>
          <h1 className="page-title">Моя коллекция</h1>
        </div>
        <Link to="/settings" className="home-settings" aria-label="Настройки">
          <FontAwesomeIcon icon={faGear} />
        </Link>
      </header>

      {items.length > 0 && (
        <div className="home-pills">
          <span className="home-pill">
            <b>{items.length}</b>{" "}
            {pluralize(items.length, ["вкус", "вкуса", "вкусов"])}
          </span>
          <span className="home-pill">
            <b>{summary.brands}</b>{" "}
            {pluralize(summary.brands, ["бренд", "бренда", "брендов"])}
          </span>
          {summary.avg && (
            <span className="home-pill">
              <b className="home-pill-star">★ {summary.avg}</b> в среднем
            </span>
          )}
          <span className="home-pill">
            <b>{summary.cans}</b> выпито
          </span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty-state home-empty">
          <FontAwesomeIcon className="empty-icon" icon={faBoxOpen} />
          <h2>Коллекция пуста</h2>
          <p>
            Уже пробовал энергетики, но не фотографировал? Отметь их в базе —
            добавишь оценку и впечатления. Новый энергетик можно
            сфотографировать через «+».
          </p>
          <div className="home-empty-actions">
            <Link to="/catalog" className="btn btn-primary">
              <FontAwesomeIcon icon={faBookOpen} /> Выбрать из базы
            </Link>
            <Link to="/add" className="btn">
              <FontAwesomeIcon icon={faPlus} /> Добавить своё
            </Link>
          </div>
        </div>
      ) : (
        <>
          <Search value={query} onChange={setQuery} />

          {!isFiltering && (
            <nav className="home-shortcuts" aria-label="Разделы">
              <Link to="/catalog" className="home-shortcut">
                <FontAwesomeIcon icon={faBookOpen} /> База
              </Link>
              <Link to="/wishlist" className="home-shortcut">
                <FontAwesomeIcon icon={faBookmark} /> Хочу попробовать
                {wishlist.length > 0 && <b>{wishlist.length}</b>}
              </Link>
              <Link
                to="/friends"
                className="home-shortcut home-shortcut-foreign"
              >
                <FontAwesomeIcon icon={faUserGroup} /> Друзья
                {imports.length > 0 && <b>{imports.length}</b>}
              </Link>
            </nav>
          )}

          {!isFiltering && (
            <div className="home-highlights">
              <DailyPick items={items} />
              {favorites.length > 0 && <CarouselTopHome items={favorites} />}
            </div>
          )}

          <h2 className="section-title">
            <FontAwesomeIcon icon={faLayerGroup} />{" "}
            {isFiltering ? "Результаты" : "Вся коллекция"}
          </h2>

          <AllProductsFeed
            items={items}
            visible={visible}
            filter={filter}
            onFilterChange={setFilter}
            brand={brand}
            onBrandChange={setBrand}
            sort={settings.sort}
            onSortChange={(sort) => updateSettings({ sort })}
          />

          {visible.length === 0 && (
            <div className="empty-state">
              <FontAwesomeIcon
                className="empty-icon"
                icon={faMagnifyingGlass}
              />
              <h2>Ничего не найдено</h2>
              <p>Попробуй изменить запрос или фильтры</p>
              <button type="button" className="btn" onClick={resetFilters}>
                Сбросить фильтры
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
