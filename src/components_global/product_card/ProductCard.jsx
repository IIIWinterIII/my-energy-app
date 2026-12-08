import PropTypes from "prop-types";
import { Link } from "react-router-dom";

import CanImage from "../CanImage";
import FavoriteButton from "../FavoriteButton";
import Rating from "../rating/Rating";
import { useCanColor } from "../../hooks/useImageColor";
import "./ProductCard.scss";

function ProductCard({ item }) {
  const color = useCanColor(item.image, item.brand);

  return (
    <Link
      to={`/product/${item.id}`}
      className="product-card"
      style={color ? { "--can-color": color } : undefined}
    >
      <div className="product-card-media">
        <CanImage
          image={item.image}
          alt={item.name}
          brand={item.brand}
          flavor={item.flavor}
        />
        <FavoriteButton id={item.id} className="product-card-fav" />
        {item.sugarFree && <span className="product-card-badge">0 сахара</span>}
      </div>
      <div className="product-card-body">
        <p className="product-card-brand">{item.brand || "Без бренда"}</p>
        <h3 className="product-card-name">{item.flavor || item.name}</h3>
        <div className="product-card-footer">
          {item.rating > 0 ? (
            <Rating value={item.rating} size="sm" />
          ) : (
            <span className="product-card-unrated">Без оценки</span>
          )}
          {item.timesDrunk > 1 && (
            <span className="product-card-count">×{item.timesDrunk}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

ProductCard.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    brand: PropTypes.string,
    flavor: PropTypes.string,
    image: PropTypes.string,
    rating: PropTypes.number,
    sugarFree: PropTypes.bool,
    timesDrunk: PropTypes.number,
  }).isRequired,
};

export default ProductCard;
