import "./Nav.scss";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { Link, useLocation } from "react-router-dom";
import routes from "../../routes";

function Nav() {
  const { pathname } = useLocation();

  return (
    <nav>
      <ul>
        {routes.map(({ path, icon }, index) => (
          <li key={index} className={`${path === "/add" ? "plus" : ""}`}>
            <Link
              className={`link ${pathname === path ? "active" : ""} `}
              to={path}
            >
              <FontAwesomeIcon className="icon" icon={icon} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Nav;
