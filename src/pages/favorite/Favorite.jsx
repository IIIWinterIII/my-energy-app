import { useEffect, useState } from "react";

import "./Favorite.scss";
import dataEnergy from "../../dataEnergy";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";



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
    <div>
      <h1>Избранное</h1>
      {dataFavorite.map((item) => (
        <div key={item.id} className="item-card">
          <button onClick={() => chosenOneProduct(item.id)}>
            <FontAwesomeIcon
              icon={
                unfavoritingIds.includes(item.id) ? faHeartRegular : faHeart
              }
            />
          </button>
          <img
            style={{ width: 150 }}
            className="item-image"
            src={item.image}
            alt={item.name}
          />
          <h3 className="item-name">{item.name}</h3>
        </div>
      ))}
    </div>
  );
}

export default Favorite;
