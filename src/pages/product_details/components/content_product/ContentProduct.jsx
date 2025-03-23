import { useState } from "react";
import dataEnergy from "../../../../dataEnergy";
import { useLocation } from "react-router-dom";
import Rating from "../../../../components_global/rating/Rating";

import "./ContentProduct.scss";

function ContentProduct() {
  let { pathname } = useLocation();
  let idProduct = pathname.replace(/[^\d]/g, "");
  let productById = dataEnergy.filter(({ id }) => id == idProduct);

  const [product, setProduct] = useState(productById[0]);

  // Функция для обновления рейтинга
  const updateRating = (productId, newRating) => {
    // Обновляем рейтинг в текущем продукте
    const updatedProduct = { ...product, rating: newRating };
    setProduct(updatedProduct); // Обновляем состояние текущего продукта

    // Тут можно обновить рейтинг в dataEnergy, если нужно
    dataEnergy.forEach((item) => {
      if (item.id === productId) {
        item.rating = newRating; // Обновляем рейтинг в глобальном массиве
      }
    });
  };

  if (!product) {
    return <div>Продукт не найден</div>;
  }

  return (
    <div className="content-product">
      <img className="product-image" src={product.image} alt={product.name} />
      <h1 className="product-name">{product.name}</h1>
      <p className="product-brand">Бренд: {product.brand}</p>
      <p className="product-flavor">Вкус: {product.flavor}</p>
      <p className="product-volume">Объём: {product.volume}</p>
      <div className="energy-level">
        <p className="energy-level-title">Уровень энергии</p>
        <p className="product-caffeine">Кофеин: {product.caffeine}</p>
        <p className="product-taurine">Таурин: {product.taurine}</p>
        <p className="product-sugar">Сахар: {product.sugar}</p>
      </div>
      <div className="product-description">
        <p className="description-title">Описание:</p>
        <p className="product-description-text">{product.description}</p>
      </div>

      <div className="rating-section">
        <p className="rating-title">Рейтинг продукта:</p>
        <p className="rating-value">{product.rating} из 5</p>
        <Rating
          className="product-rating"
          productId={product.id}
          initialRating={product.rating}
          onUpdateRating={updateRating} // Передаем функцию для обновления рейтинга
        />
      </div>
    </div>
  );
}

export default ContentProduct;
