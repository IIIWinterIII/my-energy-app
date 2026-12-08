import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronRight,
  faFileImport,
  faUserGroup,
} from "@fortawesome/free-solid-svg-icons";

import CanImage from "../../components_global/CanImage";
import { useCollection } from "../../store/collectionContext";
import { formatDate, pluralize } from "../../utils/collection";
import "./Friends.scss";

// Список импортированных коллекций других людей.
function Friends() {
  const { imports, findOwned } = useCollection();

  return (
    <div className="page friends-page">
      <header className="catalog-hero">
        <span className="catalog-hero-icon friends-icon">
          <FontAwesomeIcon icon={faUserGroup} />
        </span>
        <div>
          <h1 className="page-title">Коллекции друзей</h1>
          <p className="page-subtitle">
            Смотри, что пробовали другие, и забирай себе
          </p>
        </div>
      </header>

      {imports.length === 0 ? (
        <div className="empty-state">
          <FontAwesomeIcon className="empty-icon" icon={faUserGroup} />
          <h2>Пока никого</h2>
          <p>
            Попроси друга открыть «Настройки → Экспорт» и прислать тебе файл.
            Потом нажми «Импорт» и выбери его — коллекция появится здесь.
          </p>
          <Link to="/settings" className="btn">
            <FontAwesomeIcon icon={faFileImport} /> К импорту
          </Link>
        </div>
      ) : (
        <ul className="friend-list">
          {imports.map((entry) => {
            const newForMe = entry.items.filter(
              (item) =>
                !findOwned({
                  name: item.name,
                  catalogId: item.source?.catalogId,
                }),
            ).length;
            return (
              <li key={entry.id}>
                <Link to={`/friends/${entry.id}`} className="friend-row">
                  <span className="friend-avatar">
                    {entry.owner.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="friend-info">
                    <span className="friend-name">{entry.owner.name}</span>
                    <span className="friend-meta">
                      {entry.items.length}{" "}
                      {pluralize(entry.items.length, [
                        "энергетик",
                        "энергетика",
                        "энергетиков",
                      ])}
                      {newForMe > 0 && ` · ${newForMe} новых для тебя`}
                    </span>
                    <span className="friend-date">
                      Импортирована {formatDate(entry.importedAt)}
                    </span>
                  </span>
                  <span className="friend-preview">
                    {entry.items.slice(0, 3).map((item) => (
                      <span key={item.id}>
                        <CanImage
                          image={item.image}
                          alt=""
                          brand={item.brand}
                          flavor={item.flavor}
                        />
                      </span>
                    ))}
                  </span>
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="friend-chevron"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default Friends;
