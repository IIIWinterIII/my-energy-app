import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark, faCheck } from "@fortawesome/free-solid-svg-icons";

import CanImage from "../CanImage";
import Rating from "../rating/Rating";
import { useCanColor } from "../../hooks/useImageColor";
import "./ProductCard.scss";

// Карточка позиции из базы или чужой коллекции (открывает окно, а не страницу).
function SourceCard({ entry, owned, wished, foreign = false, onOpen }) {
  const color = useCanColor(entry.image, entry.brand);

  return (
    <button
      type="button"
      className={`product-card source-card ${foreign ? "foreign" : ""} ${owned ? "owned" : ""}`}
      style={color ? { "--can-color": color } : undefined}
      onClick={onOpen}
    >
      <div className="product-card-media">
        <CanImage
          image={entry.image}
          alt={entry.name}
          brand={entry.brand}
          flavor={entry.flavor}
        />
        {owned && (
          <span className="source-status owned" title="В коллекции">
            <FontAwesomeIcon icon={faCheck} />
          </span>
        )}
        {!owned && wished && (
          <span className="source-status wished" title="Хочу попробовать">
            <FontAwesomeIcon icon={faBookmark} />
          </span>
        )}
        {entry.sugarFree && (
          <span className="product-card-badge">0 сахара</span>
        )}
      </div>
      <div className="product-card-body">
        <p className="product-card-brand">{entry.brand || "Без бренда"}</p>
        <h3 className="product-card-name">{entry.flavor || entry.name}</h3>
        {foreign && entry.rating > 0 && (
          <Rating value={entry.rating} size="sm" />
        )}
      </div>
    </button>
  );
}

SourceCard.propTypes = {
  entry: PropTypes.object.isRequired,
  owned: PropTypes.bool,
  wished: PropTypes.bool,
  foreign: PropTypes.bool,
  onOpen: PropTypes.func.isRequired,
};

export default SourceCard;
