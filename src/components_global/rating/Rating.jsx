import { useState } from "react";

function Rating({ productId, initialRating, onUpdateRating }) {
  const [rating, setRating] = useState(initialRating);

  const handleRatingChange = (newRating) => {
    setRating(newRating);
    onUpdateRating(productId, newRating);
  };

  return (
    <div className="rating">
      <h4>Оцените продукт:</h4>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${star <= rating ? "active" : ""}`}
          onClick={() => handleRatingChange(star)}
        >
          ★
        </span>
      ))}
      <p>Текущий рейтинг: {rating}</p>
    </div>
  );
}

export default Rating;
