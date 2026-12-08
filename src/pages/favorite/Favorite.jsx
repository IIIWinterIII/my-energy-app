import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-regular-svg-icons";

import ProductCard from "../../components_global/product_card/ProductCard";
import { useCollection } from "../../store/collectionContext";
import { pluralize, sortItems } from "../../utils/collection";
import "./Favorite.scss";

function Favorite() {
  const { items } = useCollection();
  const favorites = useMemo(
    () =>
      sortItems(
        items.filter((item) => item.favorite),
        "rating",
      ),
    [items],
  );

  return (
    <div className="page favorite-page">
      <h1 className="page-title">Избранное</h1>
      <p className="page-subtitle">
        {favorites.length > 0
          ? `${favorites.length} ${pluralize(favorites.length, ["любимый", "любимых", "любимых"])}`
          : "Здесь будут твои любимые энергетики"}
      </p>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <FontAwesomeIcon className="empty-icon" icon={faHeart} />
          <h2>Пока пусто</h2>
          <p>Нажми на сердечко у энергетика, чтобы добавить его сюда</p>
          <Link to="/" className="btn">
            К коллекции
          </Link>
        </div>
      ) : (
        <div className="product-grid favorite-grid">
          {favorites.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Favorite;
