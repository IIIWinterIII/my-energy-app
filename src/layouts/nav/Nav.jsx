import "./Nav.scss";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { Link } from "react-router-dom";
import routes from "../../routes";


function Nav() {
  return (
    <nav>
      <ul>
        {routes.map(({ path, icon }, index) => (
          <li key={index}>
            <Link to={path}>
              <FontAwesomeIcon icon={icon} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Nav;
