import { useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleCheck,
  faLock,
  faPlus,
  faUserGroup,
} from "@fortawesome/free-solid-svg-icons";
import { faBookmark as faBookmarkRegular } from "@fortawesome/free-regular-svg-icons";
import { faBookmark } from "@fortawesome/free-solid-svg-icons";

import BottomSheet from "../sheet/BottomSheet";
import CanImage from "../CanImage";
import Rating from "../rating/Rating";
import { useCollection } from "../../store/collectionContext";
import { useToast } from "../toast/toastContext";
import { useCanColor } from "../../hooks/useImageColor";
import { haptic } from "../../utils/theme";
import "./ExternalItemSheet.scss";

const STATS = [
  { field: "volume", label: "Объём", unit: "мл" },
  { field: "caffeine", label: "Кофеин", unit: "мг" },
  { field: "taurine", label: "Таурин", unit: "мг" },
  { field: "sugar", label: "Сахар", unit: "г" },
];

// Энергетик не из своей коллекции: из базы (source.type = "catalog")
// или из импортированной коллекции другого человека (source.type = "friend").
function ExternalItemSheet({ entry, source, onClose, onAdded }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const {
    findOwned,
    findWish,
    addFromSource,
    addToWishlist,
    removeFromWishlist,
  } = useCollection();
  const [tried, setTried] = useState(false);
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const color = useCanColor(entry?.image, entry?.brand);

  if (!entry) return null;

  const ref = { name: entry.name, catalogId: source.catalogId };
  const owned = findOwned(ref);
  const wish = findWish(ref);
  const isFriend = source.type === "friend";

  const handleAdd = () => {
    haptic(15);
    const id = addFromSource(entry, source, {
      rating,
      note,
      triedAt: new Date().toISOString().slice(0, 10),
    });
    onClose();
    if (onAdded) {
      showToast("Добавлено в коллекцию");
      onAdded(id);
      return;
    }
    showToast("Добавлено в коллекцию", {
      actionLabel: "Открыть",
      onAction: () => navigate(`/product/${id}`),
    });
  };

  const toggleWish = () => {
    haptic();
    if (wish) {
      removeFromWishlist(wish.id);
      showToast("Убрано из «Хочу попробовать»");
    } else {
      addToWishlist(entry, source);
      showToast("Добавлено в «Хочу попробовать»", {
        actionLabel: "Список",
        onAction: () => navigate("/wishlist"),
      });
    }
  };

  return (
    <BottomSheet
      open
      title={
        isFriend ? `Из коллекции: ${source.ownerName}` : "База энергетиков"
      }
      onClose={onClose}
    >
      <div
        className={`external ${isFriend ? "external-friend" : ""}`}
        style={color ? { "--can-color": color } : undefined}
      >
        <div className="external-head">
          <div className="external-image">
            <CanImage
              image={entry.image}
              alt={entry.name}
              brand={entry.brand}
              flavor={entry.flavor}
            />
          </div>
          <div className="external-title">
            {isFriend && (
              <span className="foreign-tag">
                <FontAwesomeIcon icon={faUserGroup} /> {source.ownerName}
              </span>
            )}
            <p className="external-brand">{entry.brand}</p>
            <h3 className="external-name">{entry.flavor || entry.name}</h3>
            {entry.sugarFree && (
              <span className="external-badge">Без сахара</span>
            )}
            {isFriend && entry.rating > 0 && (
              <div className="external-owner-rating">
                Оценка {source.ownerName}:{" "}
                <Rating value={entry.rating} size="sm" />
              </div>
            )}
          </div>
        </div>

        <div className="external-stats">
          {STATS.map(({ field, label, unit }) => {
            const value =
              field === "sugar" && entry.sugarFree ? 0 : entry[field];
            const known = value !== "" && value != null;
            return (
              <div key={field} className="external-stat">
                <span className="external-stat-value">
                  {known ? value : "—"}
                  {known && <small> {unit}</small>}
                </span>
                <span className="external-stat-label">{label}</span>
              </div>
            );
          })}
        </div>
        <p className="external-lock">
          <FontAwesomeIcon icon={faLock} /> Параметры зафиксированы. Пустые
          («—») сможешь заполнить в своей карточке.
        </p>

        {isFriend && entry.note && (
          <div className="external-quote">
            <p className="external-quote-title">
              Впечатления {source.ownerName}
            </p>
            <p>{entry.note}</p>
          </div>
        )}

        {owned ? (
          <div className="external-owned">
            <FontAwesomeIcon icon={faCircleCheck} />
            <span>Уже в твоей коллекции</span>
            <button
              type="button"
              className="btn btn-small"
              onClick={() => {
                onClose();
                navigate(`/product/${owned.id}`);
              }}
            >
              Открыть
            </button>
          </div>
        ) : tried ? (
          <div className="external-tried">
            <p className="external-tried-title">Твоя оценка</p>
            <Rating value={rating} size="lg" onChange={setRating} />
            <textarea
              rows={3}
              placeholder="Впечатления: вкус, где пил, понравилось ли…"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={handleAdd}
            >
              <FontAwesomeIcon icon={faCheck} /> Добавить в коллекцию
            </button>
          </div>
        ) : (
          <div className="external-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setTried(true)}
            >
              <FontAwesomeIcon icon={faPlus} /> Я пробовал
            </button>
            <button
              type="button"
              className={`btn ${wish ? "btn-wished" : ""}`}
              onClick={toggleWish}
            >
              <FontAwesomeIcon icon={wish ? faBookmark : faBookmarkRegular} />
              {wish ? "В списке" : "Хочу попробовать"}
            </button>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}

ExternalItemSheet.propTypes = {
  entry: PropTypes.object,
  source: PropTypes.shape({
    type: PropTypes.oneOf(["catalog", "friend"]).isRequired,
    catalogId: PropTypes.string,
    importId: PropTypes.string,
    ownerName: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onAdded: PropTypes.func,
};

export default ExternalItemSheet;
