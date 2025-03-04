import "./FavoriteButton.scss";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";
import { useFavorites } from "../hooks/useFavorites.js";
/* eslint-disable react/prop-types */

function FavoriteButton({ id }) {
  const { toggleFavorite, isFavorite } = useFavorites();

  return (
    <button onClick={() => toggleFavorite(id)}>
      <FontAwesomeIcon icon={isFavorite(id) ? faHeart : faHeartRegular} />
    </button>
  );
}

export default FavoriteButton;
