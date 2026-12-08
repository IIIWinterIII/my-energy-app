import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faEye,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";

import Search from "../home/components/search/Search";
import SourceCard from "../../components_global/product_card/SourceCard";
import ExternalItemSheet from "../../components_global/external_item/ExternalItemSheet";
import { useCollection } from "../../store/collectionContext";
import { useToast } from "../../components_global/toast/toastContext";
import {
  formatDate,
  matchesQuery,
  pluralize,
  sortItems,
} from "../../utils/collection";
import "./Friends.scss";

// Просмотр чужой коллекции. Всё помечено, что это не твоё: баннер, цвет, пунктир.
function FriendCollection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { getImport, removeImport, findOwned, findWish } = useCollection();
  const entry = getImport(id);
  const [query, setQuery] = useState("");
  const [onlyNew, setOnlyNew] = useState(false);
  const [openId, setOpenId] = useState(null);

  const rows = useMemo(() => {
    if (!entry) return [];
    return sortItems(entry.items, "rating")
      .filter((item) => matchesQuery(item, query))
      .map((item) => {
        const ref = { name: item.name, catalogId: item.source?.catalogId };
        return {
          item,
          owned: Boolean(findOwned(ref)),
          wished: Boolean(findWish(ref)),
        };
      })
      .filter((row) => !onlyNew || !row.owned);
  }, [entry, query, onlyNew, findOwned, findWish]);

  if (!entry) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>Коллекция не найдена</h2>
          <Link to="/friends" className="btn">
            К списку
          </Link>
        </div>
      </div>
    );
  }

  const { owner } = entry;
  const common = entry.items.filter((item) =>
    findOwned({ name: item.name, catalogId: item.source?.catalogId }),
  ).length;
  const open = entry.items.find((item) => item.id === openId);

  const handleRemove = () => {
    if (
      !window.confirm(
        `Удалить коллекцию ${owner.name} из приложения? Твоя коллекция не изменится.`,
      )
    )
      return;
    removeImport(entry.id);
    showToast("Коллекция удалена");
    navigate("/friends", { replace: true });
  };

  return (
    <div className="page friend-page">
      <button
        type="button"
        className="friend-back"
        onClick={() => navigate("/friends")}
      >
        <FontAwesomeIcon icon={faChevronLeft} /> Коллекции друзей
      </button>

      <section className="friend-banner">
        <span className="friend-banner-ribbon">
          <FontAwesomeIcon icon={faEye} /> Чужая коллекция · только просмотр
        </span>
        <div className="friend-banner-main">
          <span className="friend-avatar large">
            {owner.name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <h1 className="friend-banner-title">Коллекция {owner.name}</h1>
            <p className="friend-banner-meta">
              {entry.items.length}{" "}
              {pluralize(entry.items.length, [
                "энергетик",
                "энергетика",
                "энергетиков",
              ])}
              {" · "}общих с тобой: {common}
            </p>
            <p className="friend-banner-meta">
              Импортирована {formatDate(entry.importedAt)}
            </p>
          </div>
        </div>
        <p className="friend-banner-hint">
          Нажми на энергетик, чтобы добавить его в свою коллекцию или в «Хочу
          попробовать».
        </p>
      </section>

      <Search value={query} onChange={setQuery} />

      <label className="catalog-toggle friend-toggle">
        <input
          type="checkbox"
          className="switch"
          checked={onlyNew}
          onChange={(event) => setOnlyNew(event.target.checked)}
        />
        Только те, которых нет у меня
      </label>

      <div className="product-grid">
        {rows.map(({ item, owned, wished }) => (
          <SourceCard
            key={item.id}
            entry={item}
            owned={owned}
            wished={wished}
            foreign
            onOpen={() => setOpenId(item.id)}
          />
        ))}
      </div>
      {rows.length === 0 && (
        <div className="empty-state">
          <h2>Ничего не найдено</h2>
        </div>
      )}

      <button
        type="button"
        className="btn btn-danger btn-block friend-remove"
        onClick={handleRemove}
      >
        <FontAwesomeIcon icon={faTrashCan} /> Удалить эту коллекцию
      </button>

      {open && (
        <ExternalItemSheet
          entry={open}
          source={{
            type: "friend",
            importId: entry.id,
            ownerName: owner.name,
            catalogId: open.source?.catalogId,
          }}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

export default FriendCollection;
