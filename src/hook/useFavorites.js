import { useState } from "react";
import dataEnergy from "../dataEnergy";

export const useFavorites = () => {
  const [favorites, setFavorites] = useState(
    dataEnergy.filter((product) => product.isFavorite)
  );

  const toggleFavorite = (id) => {
    const product = dataEnergy.find((item) => item.id === id);
    if (product) {
      product.isFavorite = !product.isFavorite;
      setFavorites(dataEnergy.filter((item) => item.isFavorite));
    }
  };

  const isFavorite = (id) => {
    return dataEnergy.some((item) => item.id === id && item.isFavorite);
  };

  return { favorites, toggleFavorite, isFavorite };
};
