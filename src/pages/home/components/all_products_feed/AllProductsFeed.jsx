import { useState } from "react";

import "./AllProductsFeed.scss";
import dataEnergy from "../../../../dataEnergy";

function AllProductsFeed() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filters = [
    { id: "all", name: "Все", type: "tag" },
    { id: "sugar_free", name: "Без сахара", type: "tag" },
    { id: "popular", name: "Популярные", type: "tag" },
    { id: "new", name: "Новые", type: "tag" },
    {
      id: "flavor",
      name: "По вкусу",
      type: "dropdown",
      options: ["Цитрус", "Ягоды", "Тропический"],
    },
    {
      id: "brand",
      name: "По бренду",
      type: "dropdown",
      options: ["Red Bull", "Monster", "Adrenaline"],
    },
  ];

  const filteredProducts = dataEnergy.filter((product) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "sugar_free") return product.isSugarFree;
    if (activeFilter === "popular") return product.isPopular;
    if (activeFilter === "new") return product.isNew;
    if (activeFilter === "flavor") return product.flavor === activeFilter; // Пример для фильтра по вкусу
    if (activeFilter === "brand") return product.brand === activeFilter; // Пример для фильтра по бренду
    return true;
  });

  return (
    <div>
      <div className="filters">
        {filters.map((filter) => {
          if (filter.type === "dropdown") {
            return (
              <div key={filter.id}>
                <label>{filter.name}</label>
                <select
                  onChange={(e) => setActiveFilter(e.target.value)}
                  defaultValue={activeFilter}
                >
                  {filter.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            );
          } else {
            return (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.name}
              </button>
            );
          }
        })}
      </div>

      <div className="grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="product-card">
            <img
              style={{ width: 100 }}
              src={product.image}
              alt={product.name}
            />
            <h3>{product.name}</h3>
            <p>Цена: {product.price}₽</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllProductsFeed;
