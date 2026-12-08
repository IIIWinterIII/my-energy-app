import { useEffect } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBolt } from "@fortawesome/free-solid-svg-icons";

import Nav from "./layouts/nav/Nav";
import routes from "./routes";
import ProductDetails from "./pages/product_details/ProductDetails";
import Add from "./pages/add/Add";
import FriendCollection from "./pages/friends/FriendCollection";
import { useCollection } from "./store/collectionContext";
import { applyAppearance } from "./utils/theme";

import "./App.scss";

// При переходе на новый экран — наверх; при «Назад» браузер сам вернёт позицию.
function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
}

// Применяет тему/акцент/масштаб из настроек и следит за системной темой.
function useAppearance(settings, ready) {
  useEffect(() => {
    // До загрузки уже действует кэш из index.html — не перетираем его умолчаниями.
    if (!ready) return undefined;
    applyAppearance(settings);
    if (settings.theme !== "system") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => applyAppearance(settings);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [settings, ready]);
}

function App() {
  const { ready, settings } = useCollection();
  const { pathname } = useLocation();
  useAppearance(settings, ready);

  if (!ready) {
    return (
      <div className="splash" aria-label="Загрузка">
        <FontAwesomeIcon icon={faBolt} />
      </div>
    );
  }

  return (
    <div className="app">
      <ScrollToTop />
      <main className="app-main">
        <div className="route-fade" key={pathname}>
          <Routes>
            {routes.map(({ path, component: Component }) => (
              <Route key={path} path={path} element={<Component />} />
            ))}
            <Route path="/edit/:id" element={<Add />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/friends/:id" element={<FriendCollection />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      <Nav />
    </div>
  );
}

export default App;
