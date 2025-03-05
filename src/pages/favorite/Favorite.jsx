import { useEffect, useState } from "react";

import "./Favorite.scss";
import dataEnergy from "../../dataEnergy";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";
import { Link } from "react-router-dom";

function Favorite() {
  const [dataFavorite, setdataFavorite] = useState([]);
  const [unfavoritingIds, setUnfavoritingIds] = useState([]);

  useEffect(() => {
    updateFavorites();
  }, []);

  const updateFavorites = () => {
    setdataFavorite(dataEnergy.filter((product) => product.isFavorite));
  };

  const chosenOneProduct = (id) => {
    setUnfavoritingIds((prev) => [...prev, id]);

    setTimeout(() => {
      dataEnergy.forEach((product) => {
        if (product.id === id) {
          product.isFavorite = false;
        }
      });

      updateFavorites();
      setUnfavoritingIds((prev) => prev.filter((itemId) => itemId !== id));
    }, 2000);
  };

  return (
    <div className="favorite-container">
      <h1 className="favorite-title">Избранное</h1>
      <div className="favorite-grid">
        {dataFavorite.map((item) => (
          <Link key={item.id} to={`/product/${item.id}`}>
          <div className="item-card">
            <button
              className="favorite-btn"
              onClick={() => chosenOneProduct(item.id)}
            >
              <FontAwesomeIcon
                icon={
                  unfavoritingIds.includes(item.id)
                    ? faHeartRegular
                    : faHeart
                }
              />
            </button>
            <img
              className="item-image"
              src={item.image}
              alt={item.name}
              />
            <h3 className="item-name">{item.name}</h3>
          </div>
              </Link>
        ))}
      </div>
    </div>
  );
}

export default Favorite;
