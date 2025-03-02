import { useEffect, useState } from "react";

import "./Favorite.scss";
import dataEnergy from "../../dataEnergy";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";

function Favorite() {
  const [dataFavorite, setdataFavorite] = useState([]);
  const [stateFavorite, setstateFavorite] = useState(true);




  useEffect(() => {
    
    updateFavorites()
      
    
  }, []);
  
  const updateFavorites = () => {
        setdataFavorite(dataEnergy.filter((product) => product.isFavorite));
      };
    
      console.log(dataFavorite);

  const chosenOneProduct = (id) => {
    dataEnergy.forEach((product) => {
        if (product.id === id) {
          product.isFavorite = !product.isFavorite;
        }
      });

      setstateFavorite(!stateFavorite)
    
      // Ждём 2 секунды перед обновлением списка избранного
      setTimeout(() => {
        updateFavorites();
      }, 1000);
  };
  
  return (
    <div>
      <h1>Избранное</h1>
      {/* Список избранного ❤️ */}
      {dataFavorite.map((item) => (
        <div key={item.id} className="item-card">
          <button onClick={() => chosenOneProduct(item.id)}>
            <FontAwesomeIcon
              icon={ stateFavorite ? faHeart : faHeartRegular}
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
