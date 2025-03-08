import { useState } from "react";
import dataEnergy from "../../../../dataEnergy";
import { useLocation } from "react-router-dom";
import Rating from "../../../../components_global/rating/Rating"; // Импортируем компонент рейтинга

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
      <img style={{ width: 350 }} src={product.image} alt={product.name} />
      <h1>{product.name}</h1>
      <p>Бренд: {product.brand}</p>
      <p>Вкус: {product.flavor}</p>
      <p>Объём: {product.volume} </p>
      <div>
        <p>Уровень энергии</p>
        <p>Кофеин: {product.caffeine}</p>
        <p>Таурин: {product.taurine}</p>
        <p>Сахар: {product.sugar}</p>
      </div>
      <div>
        <p>Описание:</p>
        <p>{product.description}</p>
      </div>

      {/* Добавляем компонент рейтинга */}
      <div className="rating-section">
        <p>Рейтинг продукта:</p>
        <p>{product.rating} из 5</p>
        <Rating
          productId={product.id}
          initialRating={product.rating}
          onUpdateRating={updateRating} // Передаем функцию для обновления рейтинга
        />
      </div>
    </div>
  );
}

export default ContentProduct;
