import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faCamera,
  faUserGroup,
  faChevronLeft,
  faMinus,
  faPen,
  faPlus,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";

import CanImage from "../../components_global/CanImage";
import FavoriteButton from "../../components_global/FavoriteButton";
import Rating from "../../components_global/rating/Rating";
import { useCollection } from "../../store/collectionContext";
import { haptic } from "../../utils/theme";
import { useCanColor } from "../../hooks/useImageColor";
import { useToast } from "../../components_global/toast/toastContext";
import "./ProductDetails.scss";

const RATING_WORDS = [
  "Без оценки",
  "Ужасно",
  "Так себе",
  "Нормально",
  "Хорошо",
  "Шедевр",
];

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
}

function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const showToast = useToast();
  const { getItem, setRating, changeTimesDrunk, deleteItem, restoreItem } =
    useCollection();
  const product = getItem(id);
  const color = useCanColor(product?.image, product?.brand);

  // Если карточку открыли по прямой ссылке, «Назад» ведёт на главную.
  const goBack = () =>
    location.key !== "default" ? navigate(-1) : navigate("/");

  if (!product) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>Энергетик не найден</h2>
          <p>Возможно, он был удалён</p>
          <Link to="/" className="btn">
            К коллекции
          </Link>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    const removed = deleteItem(product.id);
    navigate("/", { replace: true });
    showToast(`«${removed.name}» удалён`, {
      actionLabel: "Отменить",
      onAction: () => restoreItem(removed),
      duration: 6000,
    });
  };

  const stats = [
    { label: "Объём", value: product.volume, unit: "мл" },
    { label: "Кофеин", value: product.caffeine, unit: "мг" },
    { label: "Таурин", value: product.taurine, unit: "мг" },
    { label: "Сахар", value: product.sugarFree ? 0 : product.sugar, unit: "г" },
  ];
  const triedAt = formatDate(product.triedAt);

  return (
    <div
      className="product-details"
      style={color ? { "--can-color": color } : undefined}
    >
      <div className="details-topbar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Назад"
          onClick={goBack}
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        <div className="details-topbar-actions">
          <FavoriteButton id={product.id} className="icon-btn" />
          <Link
            to={`/edit/${product.id}`}
            className="icon-btn"
            aria-label="Редактировать"
          >
            <FontAwesomeIcon icon={faPen} />
          </Link>
        </div>
      </div>

      <div className="details-hero">
        <CanImage
          image={product.image}
          alt={product.name}
          brand={product.brand}
          flavor={product.flavor}
        />
        {(!product.image || product.image.startsWith("art:")) && (
          <Link
            to={`/edit/${product.id}?photo=online`}
            className="btn btn-small details-add-photo"
          >
            <FontAwesomeIcon icon={faCamera} /> Добавить фото
          </Link>
        )}
      </div>

      <div className="details-sheet">
        {product.source && (
          <span className={`details-source ${product.source.type}`}>
            <FontAwesomeIcon
              icon={product.source.type === "friend" ? faUserGroup : faBookOpen}
            />
            {product.source.type === "friend"
              ? ` Из коллекции ${product.source.ownerName}`
              : " Из базы энергетиков"}
          </span>
        )}
        <p className="details-brand">{product.brand || "Без бренда"}</p>
        <h1 className="details-name">{product.name}</h1>
        {product.flavor && (
          <p className="details-flavor">Вкус: {product.flavor}</p>
        )}
        {product.sugarFree && <span className="details-badge">Без сахара</span>}

        <section className="details-block details-rating">
          <Rating
            value={product.rating}
            size="lg"
            onChange={(value) => {
              haptic();
              setRating(product.id, value);
            }}
          />
          <p className="details-rating-word">{RATING_WORDS[product.rating]}</p>
        </section>

        <section className="details-stats">
          {stats.map(({ label, value, unit }) => (
            <div key={label} className="details-stat">
              <span className="details-stat-value">
                {value === "" || value === undefined ? "—" : value}
                {value !== "" && value !== undefined && <small> {unit}</small>}
              </span>
              <span className="details-stat-label">{label}</span>
            </div>
          ))}
        </section>

        <section className="details-block details-counter">
          <div>
            <p className="details-label">Выпито банок</p>
            {triedAt && <p className="details-hint">Впервые: {triedAt}</p>}
          </div>
          <div className="counter">
            <button
              type="button"
              className="counter-btn"
              aria-label="Минус одна"
              disabled={!product.timesDrunk}
              onClick={() => changeTimesDrunk(product.id, -1)}
            >
              <FontAwesomeIcon icon={faMinus} />
            </button>
            <span className="counter-value">{product.timesDrunk || 0}</span>
            <button
              type="button"
              className="counter-btn"
              aria-label="Плюс одна"
              onClick={() => {
                haptic();
                changeTimesDrunk(product.id, 1);
              }}
            >
              <FontAwesomeIcon icon={faPlus} />
            </button>
          </div>
        </section>

        {product.note && (
          <section className="details-block">
            <p className="details-label">Мои впечатления</p>
            <p className="details-text">{product.note}</p>
          </section>
        )}

        {product.description && (
          <section className="details-block">
            <p className="details-label">Описание</p>
            <p className="details-text">{product.description}</p>
          </section>
        )}

        <button
          type="button"
          className="btn btn-danger btn-block details-delete"
          onClick={handleDelete}
        >
          <FontAwesomeIcon icon={faTrashCan} /> Удалить из коллекции
        </button>
      </div>
    </div>
  );
}

export default ProductDetails;
