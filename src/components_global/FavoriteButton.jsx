import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";

import { useCollection } from "../store/collectionContext";
import { haptic } from "../utils/theme";
import { useToast } from "./toast/toastContext";
import "./FavoriteButton.scss";

function FavoriteButton({ id, className = "" }) {
  const { getItem, toggleFavorite } = useCollection();
  const showToast = useToast();
  const active = Boolean(getItem(id)?.favorite);

  return (
    <button
      type="button"
      className={`favorite-button ${active ? "active" : ""} ${className}`}
      aria-pressed={active}
      aria-label={active ? "Убрать из избранного" : "В избранное"}
      onClick={(event) => {
        // Кнопка лежит внутри ссылки-карточки: не переходим по ней.
        event.preventDefault();
        event.stopPropagation();
        haptic();
        toggleFavorite(id);
        if (active) {
          showToast("Убрано из избранного", {
            actionLabel: "Вернуть",
            onAction: () => toggleFavorite(id),
          });
        }
      }}
    >
      <FontAwesomeIcon icon={active ? faHeart : faHeartRegular} />
    </button>
  );
}

FavoriteButton.propTypes = {
  id: PropTypes.string.isRequired,
  className: PropTypes.string,
};

export default FavoriteButton;
