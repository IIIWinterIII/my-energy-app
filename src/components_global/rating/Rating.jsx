import PropTypes from "prop-types";

import "./Rating.scss";

// Повторное нажатие на ту же звезду снимает оценку.
function Rating({ value, onChange, size = "md" }) {
  const readOnly = !onChange;

  return (
    <div
      className={`rating rating-${size} ${readOnly ? "read-only" : ""}`}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`Оценка ${value} из 5`}
    >
      {[1, 2, 3, 4, 5].map((star) =>
        readOnly ? (
          <span key={star} className={`star ${star <= value ? "filled" : ""}`}>
            ★
          </span>
        ) : (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} из 5`}
            className={`star ${star <= value ? "filled" : ""}`}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onChange(star === value ? 0 : star);
            }}
          >
            ★
          </button>
        ),
      )}
    </div>
  );
}

Rating.propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func,
  size: PropTypes.oneOf(["sm", "md", "lg"]),
};

export default Rating;
