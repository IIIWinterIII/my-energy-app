import PropTypes from "prop-types";

import { NUTRITION_FIELDS, per100 } from "../../data/catalog";
import "./NutritionInfo.scss";

const known = (v) => v !== "" && v !== undefined && v !== null;

// Пищевая ценность на банку + на 100 мл, особенности и состав.
// Общий блок для карточки энергетика и окна позиции из базы/чужой коллекции.
function NutritionInfo({ item }) {
  const valueOf = (field) =>
    field === "sugar" && item.sugarFree ? 0 : item[field];
  const tiles = NUTRITION_FIELDS.filter(
    ({ field, core }) => core || known(valueOf(field)),
  );

  const per100Parts = [
    ["caffeine", "мг кофеина"],
    ["sugar", "г сахара"],
    ["carbs", "г углеводов"],
    ["kcal", "ккал"],
  ]
    .map(([field, unit]) => {
      const v = per100(valueOf(field), item.volume);
      return v === null ? null : `${String(v).replace(".", ",")} ${unit}`;
    })
    .filter(Boolean);

  return (
    <div className="nutrition">
      <div className={`nutrition-tiles ${tiles.length > 4 ? "six" : ""}`}>
        {tiles.map(({ field, label, unit }) => {
          const v = valueOf(field);
          return (
            <div key={field} className="nutrition-tile">
              <span className="nutrition-value">
                {known(v) ? String(v).replace(".", ",") : "—"}
                {known(v) && <small> {unit}</small>}
              </span>
              <span className="nutrition-label">{label}</span>
            </div>
          );
        })}
      </div>

      {per100Parts.length > 0 && (
        <p className="nutrition-per100">На 100 мл: {per100Parts.join(" · ")}</p>
      )}

      {item.highlights?.length > 0 && (
        <ul className="nutrition-highlights">
          {item.highlights.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      )}

      {item.ingredients && (
        <details className="nutrition-ingredients">
          <summary>Состав</summary>
          <p>{item.ingredients}</p>
        </details>
      )}
    </div>
  );
}

NutritionInfo.propTypes = {
  item: PropTypes.object.isRequired,
};

export default NutritionInfo;
