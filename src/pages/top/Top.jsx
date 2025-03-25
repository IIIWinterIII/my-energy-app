import { useState, useEffect } from "react";
import dataEnergy from "../../dataEnergy"; // импортируем данные
import Rating from "../../components_global/rating/Rating"; // Импортируем компонент рейтинга

import "./Top.scss"; // Добавляем импорт SCSS стилей

function Top() {
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    // Сортируем продукты по рейтингу в порядке убывания и берём только первые 10
    const sortedProducts = [...dataEnergy]
      .sort((a, b) => b.rating - a.rating) // Сортировка по рейтингу
      .slice(0, 10); // Берём только первые 10
    setTopProducts(sortedProducts);
  }, []);

  // Функция для обновления рейтинга
  const updateRating = (productId, newRating) => {
    const updatedProducts = topProducts.map((product) =>
      product.id === productId ? { ...product, rating: newRating } : product
    );
    setTopProducts(updatedProducts); // Обновляем состояние Топ-10

    // Также обновляем рейтинг в глобальных данных
    dataEnergy.forEach((item) => {
      if (item.id === productId) {
        item.rating = newRating;
      }
    });
  };

  return (
    <div className="top-products">
      <h1 className="top-products-title">Топ 10 Энергетиков</h1>
      <div className="top-products-list">
        {topProducts.map((product, index) => (
          <div
            key={product.id}
            className={`product-card ${
              index === 0
                ? "gold"
                : index === 1
                ? "silver"
                : index === 2
                ? "bronze"
                : ""
            }`}
          >
            <img
              className="product-image"
              src={product.image}
              alt={product.name}
            />
            <h3 className="product-name">{product.name}</h3>
            <p className="product-rating">Рейтинг: {product.rating}</p>
            <Rating
              productId={product.id}
              initialRating={product.rating}
              onUpdateRating={updateRating}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Top;
