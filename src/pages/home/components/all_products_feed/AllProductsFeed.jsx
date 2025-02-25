import { useState } from "react";

import "./AllProductsFeed.scss";
import dataEnergy from "../../../../dataEnergy";

function AllProductsFeed() {
  const [filtersState, setFiltersState] = useState({
    brand: "Все",
    sugar_free: false,
    popular: false,
    new: false,
  });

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

  const handleFilterChange = (filterId, value) => {
    setFiltersState((prevState) => ({
      ...prevState,
      [filterId]: value,
    }));
  };

  const filteredProducts = dataEnergy.filter((product) => {
    const { brand, sugar_free, popular, new: isNew } = filtersState;

    const matchesBrand = brand === "Все" || product.brand === brand;
    const matchesSugarFree = sugar_free ? product.isSugarFree : true;
    const matchesPopular = popular ? product.isPopular : true;
    const matchesNew = isNew ? product.isNew : true;

    return matchesBrand && matchesSugarFree && matchesPopular && matchesNew;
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
                  onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                  value={filtersState[filter.id]}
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
                onClick={() => handleFilterChange(filter.id, !filtersState[filter.id])}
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
