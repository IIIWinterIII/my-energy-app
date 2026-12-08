import { useMemo } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBolt, faDice } from "@fortawesome/free-solid-svg-icons";

import CanImage from "../../../../components_global/CanImage";
import Rating from "../../../../components_global/rating/Rating";
import { useCanColor } from "../../../../hooks/useImageColor";
import { useSessionState } from "../../../../hooks/useSessionState";
import { haptic } from "../../../../utils/theme";
import "./DailyPick.scss";

function hashString(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1)
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

// «Энергетик дня»: каждый день свой, кубик — выбрать другой.
function DailyPick({ items }) {
  const [shift, setShift] = useSessionState("home:daily-shift", 0);
  const today = new Date().toISOString().slice(0, 10);

  const item = useMemo(() => {
    const sorted = [...items].sort((a, b) => a.id.localeCompare(b.id));
    return sorted[(hashString(today) + shift) % sorted.length];
  }, [items, today, shift]);

  const color = useCanColor(item?.image, item?.brand);
  if (!item) return null;

  return (
    <section
      className="daily-pick"
      style={color ? { "--can-color": color } : undefined}
    >
      <div className="daily-text">
        <span className="daily-label">
          <FontAwesomeIcon icon={faBolt} />{" "}
          {shift ? "Случайный выбор" : "Энергетик дня"}
        </span>
        <p className="daily-brand">{item.brand}</p>
        <h2 className="daily-name">{item.flavor || item.name}</h2>
        {item.rating > 0 && <Rating value={item.rating} size="sm" />}
        <div className="daily-actions">
          <Link to={`/product/${item.id}`} className="btn btn-small daily-open">
            Открыть
          </Link>
          {items.length > 1 && (
            <button
              type="button"
              className="btn btn-small daily-dice"
              aria-label="Выбрать другой"
              onClick={() => {
                haptic();
                setShift(
                  (value) =>
                    value + 1 + Math.floor(Math.random() * (items.length - 1)),
                );
              }}
            >
              <FontAwesomeIcon icon={faDice} />
            </button>
          )}
        </div>
      </div>
      <Link
        to={`/product/${item.id}`}
        className="daily-image"
        tabIndex={-1}
        aria-hidden="true"
      >
        <CanImage
          image={item.image}
          alt=""
          brand={item.brand}
          flavor={item.flavor}
          key={item.id}
        />
      </Link>
    </section>
  );
}

DailyPick.propTypes = {
  items: PropTypes.array.isRequired,
};

export default DailyPick;
