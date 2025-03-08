import { useState } from "react";
import PropTypes from "prop-types";

import "./Rating.scss"

const Rating = ({ productId, initialRating, onUpdateRating }) => {
    const [rating, setRating] = useState(initialRating);
  
    const handleRatingChange = (newRating) => {
      setRating(newRating);
      onUpdateRating(productId, newRating); // Отправляем новый рейтинг
    };
  
    return (
      <div className="rating-container">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`star ${star <= rating ? "filled" : ""}`}
            onClick={() => handleRatingChange(star)}
          >
            ★
          </span>
        ))}
      </div>
    );
  };
  

Rating.propTypes = {
  productId: PropTypes.string.isRequired,
  initialRating: PropTypes.number.isRequired,
  onUpdateRating: PropTypes.func.isRequired,
};

export default Rating;
