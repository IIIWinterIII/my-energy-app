import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";

import Search from "../home/components/search/Search";
import SourceCard from "../../components_global/product_card/SourceCard";
import ExternalItemSheet from "../../components_global/external_item/ExternalItemSheet";
import { catalog, catalogBrands } from "../../data/catalog";
import { useCollection } from "../../store/collectionContext";
import { useSessionState } from "../../hooks/useSessionState";
import { matchesQuery } from "../../utils/collection";
import "./Catalog.scss";

// «База энергетиков»: добавить то, что пробовал раньше, но не сфотографировал.
function Catalog() {
  const { findOwned, findWish } = useCollection();
  const [query, setQuery] = useSessionState("catalog:query", "");
  const [brand, setBrand] = useSessionState("catalog:brand", "");
  const [hideOwned, setHideOwned] = useSessionState("catalog:hideOwned", false);
  const [openId, setOpenId] = useState(null);

  const rows = useMemo(
    () =>
      catalog
        .filter(
          (entry) =>
            (!brand || entry.brand === brand) && matchesQuery(entry, query),
        )
        .map((entry) => {
          const ref = { name: entry.name, catalogId: entry.id };
          return {
            entry,
            owned: Boolean(findOwned(ref)),
            wished: Boolean(findWish(ref)),
          };
        })
        .filter((row) => !hideOwned || !row.owned),
    [brand, query, hideOwned, findOwned, findWish],
  );

  const ownedCount = useMemo(
    () =>
      catalog.filter((entry) =>
        findOwned({ name: entry.name, catalogId: entry.id }),
      ).length,
    [findOwned],
  );
  const open = catalog.find((entry) => entry.id === openId);

  return (
    <div className="page catalog-page">
      <header className="catalog-hero">
        <span className="catalog-hero-icon">
          <FontAwesomeIcon icon={faBookOpen} />
        </span>
        <div>
          <h1 className="page-title">База энергетиков</h1>
          <p className="page-subtitle">
            Пробовал, но не сфотографировал? Найди здесь и добавь в коллекцию
          </p>
        </div>
      </header>

      <div className="catalog-progress">
        <span>
          Отмечено <b>{ownedCount}</b> из {catalog.length}
        </span>
        <span className="catalog-progress-track">
          <span style={{ width: `${(ownedCount / catalog.length) * 100}%` }} />
        </span>
      </div>

      <Search value={query} onChange={setQuery} />

      <div className="chips-row catalog-chips" role="group" aria-label="Бренд">
        <button
          type="button"
          className={`chip ${!brand ? "active" : ""}`}
          onClick={() => setBrand("")}
        >
          Все бренды
        </button>
        {catalogBrands.map((name) => (
          <button
            key={name}
            type="button"
            className={`chip ${brand === name ? "active" : ""}`}
            onClick={() => setBrand(brand === name ? "" : name)}
          >
            {name}
          </button>
        ))}
      </div>

      <label className="catalog-toggle">
        <input
          type="checkbox"
          className="switch"
          checked={hideOwned}
          onChange={(event) => setHideOwned(event.target.checked)}
        />
        Скрыть те, что уже в коллекции
      </label>

      {rows.length === 0 ? (
        <div className="empty-state">
          <FontAwesomeIcon className="empty-icon" icon={faMagnifyingGlass} />
          <h2>В базе не нашлось</h2>
          <p>Добавь энергетик вручную через кнопку «+»</p>
        </div>
      ) : (
        <div className="product-grid">
          {rows.map(({ entry, owned, wished }) => (
            <SourceCard
              key={entry.id}
              entry={entry}
              owned={owned}
              wished={wished}
              onOpen={() => setOpenId(entry.id)}
            />
          ))}
        </div>
      )}

      {open && (
        <ExternalItemSheet
          entry={open}
          source={{ type: "catalog", catalogId: open.id }}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

export default Catalog;
