import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrophy } from "@fortawesome/free-solid-svg-icons";

import CanImage from "../../components_global/CanImage";
import Rating from "../../components_global/rating/Rating";
import { useCollection } from "../../store/collectionContext";
import { useSessionState } from "../../hooks/useSessionState";
import { CANS, pluralize, sortItems } from "../../utils/collection";
import "./Top.scss";

const MODES = [
  { id: "rating", label: "По оценке" },
  { id: "drunk", label: "Чаще пью" },
];
const PLACES = ["gold", "silver", "bronze"];

function Top() {
  const { items } = useCollection();
  const [mode, setMode] = useSessionState("top:mode", "rating");

  const ranked = useMemo(() => {
    const pool =
      mode === "rating"
        ? items.filter((item) => item.rating > 0)
        : items.filter((item) => item.timesDrunk > 0);
    return sortItems(pool, mode).slice(0, 10);
  }, [items, mode]);

  return (
    <div className="page top-page">
      <h1 className="page-title">Топ-10</h1>
      <p className="page-subtitle">Лучшее из попробованного</p>

      <div className="segmented" role="tablist">
        {MODES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            className={mode === id ? "active" : ""}
            onClick={() => setMode(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {ranked.length === 0 ? (
        <div className="empty-state">
          <FontAwesomeIcon className="empty-icon" icon={faTrophy} />
          <h2>Рейтинг пуст</h2>
          <p>
            {mode === "rating"
              ? "Поставь оценки энергетикам — и здесь появится твой топ"
              : "Отмечай, сколько банок выпил, в карточке энергетика"}
          </p>
        </div>
      ) : (
        <ol className="top-list">
          {ranked.map((item, index) => (
            <li key={item.id}>
              <Link
                to={`/product/${item.id}`}
                className={`top-item ${PLACES[index] ?? ""}`}
              >
                <span className="top-place">{index + 1}</span>
                <span className="top-thumb">
                  <CanImage
                    image={item.image}
                    alt={item.name}
                    brand={item.brand}
                    flavor={item.flavor}
                  />
                </span>
                <span className="top-info">
                  <span className="top-name">{item.name}</span>
                  {mode === "rating" ? (
                    <Rating value={item.rating} size="sm" />
                  ) : (
                    <span className="top-meta">
                      {item.timesDrunk} {pluralize(item.timesDrunk, CANS)}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default Top;
