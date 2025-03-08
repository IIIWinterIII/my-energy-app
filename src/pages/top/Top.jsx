import { useState, useEffect } from "react";
import dataEnergy from "../../dataEnergy";  // импортируем данные

function Top() {
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    // Сортируем продукты по рейтингу в порядке убывания и берём только первые 10
    const sortedProducts = [...dataEnergy]
      .sort((a, b) => b.rating - a.rating) // Сортировка по рейтингу
      .slice(0, 10);  // Берём только первые 10
    setTopProducts(sortedProducts);
  }, []);

  return (
    <div className="top-products">
      <h1>Топ 10 Энергетиков</h1>
      <div className="top-products-list">
        {topProducts.map((product) => (
          <div key={product.id} className="product-card">
            <img style={{width: 150}} src={product.image} alt={product.name} />
            <h3>{product.name}</h3>
            <p>Рейтинг: {product.rating}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Top;
