import { NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBolt } from "@fortawesome/free-solid-svg-icons";

import routes from "../../routes";
import { useCollection } from "../../store/collectionContext";
import "./Nav.scss";

// Одна навигация, два вида: нижняя панель на телефоне и боковое меню на большом экране.
function Nav() {
  const { items } = useCollection();

  return (
    <nav className="app-nav" aria-label="Основная навигация">
      <div className="nav-brand">
        <span className="nav-logo">
          <FontAwesomeIcon icon={faBolt} />
        </span>
        <span>
          <span className="nav-brand-title">Энергетики</span>
          <span className="nav-brand-sub">{items.length} в коллекции</span>
        </span>
      </div>
      <ul>
        {routes.map(({ path, icon, label, sidebarLabel, primary, mobile }) => (
          <li
            key={path}
            className={`${primary ? "nav-item-primary" : ""} ${mobile ? "" : "nav-item-desktop"}`}
          >
            <NavLink
              to={path}
              end
              className={({ isActive }) =>
                `nav-link ${primary ? "nav-link-primary" : ""} ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">
                <FontAwesomeIcon icon={icon} />
              </span>
              <span className="nav-label nav-label-mobile">{label}</span>
              <span className="nav-label nav-label-desktop">
                {sidebarLabel ?? label}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Nav;
