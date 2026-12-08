import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faBookmark,
  faCheck,
  faPlus,
  faUserGroup,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

import CanImage from "../../components_global/CanImage";
import ExternalItemSheet from "../../components_global/external_item/ExternalItemSheet";
import { catalog } from "../../data/catalog";
import { useCollection } from "../../store/collectionContext";
import { useToast } from "../../components_global/toast/toastContext";
import { matchesQuery, normalizeText, pluralize } from "../../utils/collection";
import { haptic } from "../../utils/theme";
import "./Wishlist.scss";

function sourceLabel(wish) {
  if (wish.source?.type === "catalog")
    return { icon: faBookOpen, text: "из базы" };
  if (wish.source?.type === "friend")
    return { icon: faUserGroup, text: `от ${wish.source.ownerName}` };
  return null;
}

function Wishlist() {
  const navigate = useNavigate();
  const showToast = useToast();
  const {
    wishlist,
    findOwned,
    addToWishlist,
    removeFromWishlist,
    restoreWish,
  } = useCollection();
  const [text, setText] = useState("");
  const [tryingId, setTryingId] = useState(null);

  // Подсказки из базы, пока пользователь печатает.
  const suggestions = useMemo(() => {
    if (normalizeText(text).length < 2) return [];
    return catalog.filter((entry) => matchesQuery(entry, text)).slice(0, 5);
  }, [text]);

  const addManual = () => {
    const name = text.trim();
    if (!name) return;
    haptic();
    addToWishlist({ name, brand: "", flavor: "" });
    setText("");
  };

  const addCatalog = (entry) => {
    haptic();
    if (findOwned({ name: entry.name, catalogId: entry.id })) {
      showToast("Он уже есть в твоей коллекции");
      return;
    }
    addToWishlist(entry, { type: "catalog", catalogId: entry.id });
    setText("");
  };

  const handleTried = (wish) => {
    // Из базы или от друга — параметры известны: сразу оцениваем.
    if (wish.source) setTryingId(wish.id);
    // Записан вручную — открываем полную форму, чтобы заполнить данные.
    else navigate(`/add?wish=${wish.id}`);
  };

  const handleRemove = (wish) => {
    const removed = removeFromWishlist(wish.id);
    showToast("Убрано из списка", {
      actionLabel: "Вернуть",
      onAction: () => restoreWish(removed),
    });
  };

  const trying = wishlist.find((wish) => wish.id === tryingId);

  return (
    <div className="page wishlist-page">
      <header className="catalog-hero">
        <span className="catalog-hero-icon wishlist-icon">
          <FontAwesomeIcon icon={faBookmark} />
        </span>
        <div>
          <h1 className="page-title">Хочу попробовать</h1>
          <p className="page-subtitle">
            {wishlist.length
              ? `${wishlist.length} ${pluralize(wishlist.length, ["энергетик", "энергетика", "энергетиков"])} в поиске`
              : "Список энергетиков, которые хочешь найти"}
          </p>
        </div>
      </header>

      <form
        className="wish-add"
        onSubmit={(event) => {
          event.preventDefault();
          addManual();
        }}
      >
        <input
          type="text"
          enterKeyHint="done"
          placeholder="Что хочешь попробовать?"
          aria-label="Название энергетика"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!text.trim()}
          aria-label="Добавить"
        >
          <FontAwesomeIcon icon={faPlus} />
        </button>
      </form>

      {suggestions.length > 0 && (
        <ul className="wish-suggestions">
          <li className="wish-suggestions-title">Из базы</li>
          {suggestions.map((entry) => (
            <li key={entry.id}>
              <button type="button" onClick={() => addCatalog(entry)}>
                <span className="wish-suggestion-thumb">
                  <CanImage
                    image={entry.image}
                    alt=""
                    brand={entry.brand}
                    flavor={entry.flavor}
                  />
                </span>
                <span>
                  <b>{entry.flavor}</b>
                  <small>{entry.brand}</small>
                </span>
                <FontAwesomeIcon icon={faPlus} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {wishlist.length === 0 ? (
        <div className="empty-state">
          <FontAwesomeIcon className="empty-icon" icon={faBookmark} />
          <h2>Список пуст</h2>
          <p>
            Впиши название выше или отметь энергетики в базе и в коллекциях
            друзей
          </p>
          <Link to="/catalog" className="btn">
            <FontAwesomeIcon icon={faBookOpen} /> Открыть базу
          </Link>
        </div>
      ) : (
        <ul className="wish-list">
          {wishlist.map((wish) => {
            const label = sourceLabel(wish);
            return (
              <li
                key={wish.id}
                className={`wish-item ${wish.source?.type === "friend" ? "foreign" : ""}`}
              >
                <span className="wish-thumb">
                  <CanImage
                    image={wish.image}
                    alt=""
                    brand={wish.brand || wish.name}
                    flavor={wish.flavor}
                  />
                </span>
                <span className="wish-info">
                  <span className="wish-name">{wish.flavor || wish.name}</span>
                  {wish.brand && (
                    <span className="wish-brand">{wish.brand}</span>
                  )}
                  {label && (
                    <span className="wish-source">
                      <FontAwesomeIcon icon={label.icon} /> {label.text}
                    </span>
                  )}
                </span>
                <span className="wish-actions">
                  <button
                    type="button"
                    className="btn btn-small btn-primary"
                    onClick={() => handleTried(wish)}
                  >
                    <FontAwesomeIcon icon={faCheck} /> Попробовал
                  </button>
                  <button
                    type="button"
                    className="wish-remove"
                    aria-label="Убрать из списка"
                    onClick={() => handleRemove(wish)}
                  >
                    <FontAwesomeIcon icon={faXmark} />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {trying && (
        <ExternalItemSheet
          entry={trying}
          source={trying.source}
          onClose={() => setTryingId(null)}
        />
      )}
    </div>
  );
}

export default Wishlist;
