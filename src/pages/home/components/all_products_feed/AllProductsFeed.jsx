import { useMemo } from "react";
import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDownWideShort } from "@fortawesome/free-solid-svg-icons";

import ProductCard from "../../../../components_global/product_card/ProductCard";
import { getBrands, SORT_OPTIONS } from "../../../../utils/collection";
import "./AllProductsFeed.scss";

const FILTER_CHIPS = [
  { id: "all", label: "Все" },
  { id: "favorite", label: "♥ Избранное" },
  { id: "sugarFree", label: "Без сахара" },
  { id: "unrated", label: "Без оценки" },
];

function AllProductsFeed({
  items,
  visible,
  filter,
  onFilterChange,
  brand,
  onBrandChange,
  sort,
  onSortChange,
}) {
  // Бренды берутся из самой коллекции, а не из захардкоженного списка.
  const brands = useMemo(() => getBrands(items), [items]);

  return (
    <section className="feed">
      <div className="chips-row" role="group" aria-label="Фильтры">
        {FILTER_CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className={`chip ${filter === chip.id ? "active" : ""}`}
            aria-pressed={filter === chip.id}
            onClick={() => onFilterChange(chip.id)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {brands.length > 1 && (
        <div className="chips-row" role="group" aria-label="Бренд">
          {brands.map((name) => (
            <button
              key={name}
              type="button"
              className={`chip chip-brand ${brand === name ? "active" : ""}`}
              aria-pressed={brand === name}
              onClick={() => onBrandChange(brand === name ? "" : name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      <div className="feed-toolbar">
        <span className="feed-count">Найдено: {visible.length}</span>
        <label className="feed-sort">
          <FontAwesomeIcon icon={faArrowDownWideShort} />
          <span className="visually-hidden">Сортировка</span>
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="product-grid">
        {visible.map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

AllProductsFeed.propTypes = {
  items: PropTypes.array.isRequired,
  visible: PropTypes.array.isRequired,
  filter: PropTypes.string.isRequired,
  onFilterChange: PropTypes.func.isRequired,
  brand: PropTypes.string.isRequired,
  onBrandChange: PropTypes.func.isRequired,
  sort: PropTypes.string.isRequired,
  onSortChange: PropTypes.func.isRequired,
};

export default AllProductsFeed;
