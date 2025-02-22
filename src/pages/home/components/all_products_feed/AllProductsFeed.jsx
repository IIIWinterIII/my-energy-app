import { useState } from "react";

import "./AllProductsFeed.scss";
import dataEnergy from "../../../../dataEnergy";

function AllProductsFeed() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filters = [
    { id: "all", name: "Все", type: "tag" },
    { id: "new", name: "Новые", type: "tag" },
    { id: "popular", name: "Популярные", type: "tag" },
    { id: "sugar_free", name: "Без сахара", type: "tag" },
    {
      id: "brand",
      name: "По бренду",
      type: "dropdown",
      options: [
        "Все",
        "Red Bull",
        "Monster",
        "Adrenaline",
        "Tornado energy",
        "Gorilla",
      ],
    },
  ];

  const filteredProducts = dataEnergy.filter((product) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "sugar_free") return product.isSugarFree;
    if (activeFilter === "popular") return product.isPopular;
    if (activeFilter === "new") return product.isNew;
    if (activeFilter !== "Все" && filters.some((f) => f.id === "brand"))
      return product.brand === activeFilter;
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
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllProductsFeed;
