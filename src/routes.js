import {
  faBookOpen,
  faBookmark,
  faChartSimple,
  faGear,
  faHeart,
  faHouseChimney,
  faPlus,
  faTrophy,
  faUserGroup,
} from "@fortawesome/free-solid-svg-icons";

import Home from "./pages/home/Home.jsx";
import Favorite from "./pages/favorite/Favorite.jsx";
import Add from "./pages/add/Add.jsx";
import Top from "./pages/top/Top.jsx";
import Stats from "./pages/stats/Stats.jsx";
import Settings from "./pages/settings/Settings.jsx";
import Catalog from "./pages/catalog/Catalog.jsx";
import Wishlist from "./pages/wishlist/Wishlist.jsx";
import Friends from "./pages/friends/Friends.jsx";

// Порядок = порядок в боковом меню (большой экран).
// mobile — показывать в нижней панели телефона (там помещается 5 кнопок);
// остальные разделы на телефоне открываются из «Профиля» и с главной.
const routes = [
  {
    path: "/",
    label: "Коллекция",
    icon: faHouseChimney,
    component: Home,
    mobile: true,
  },
  { path: "/favorite", label: "Избранное", icon: faHeart, component: Favorite },
  {
    path: "/wishlist",
    label: "Хочу",
    sidebarLabel: "Хочу попробовать",
    icon: faBookmark,
    component: Wishlist,
    mobile: true,
  },
  {
    path: "/add",
    label: "Добавить",
    icon: faPlus,
    component: Add,
    primary: true,
    mobile: true,
  },
  { path: "/top", label: "Топ", icon: faTrophy, component: Top, mobile: true },
  {
    path: "/catalog",
    label: "База энергетиков",
    icon: faBookOpen,
    component: Catalog,
  },
  {
    path: "/friends",
    label: "Коллекции друзей",
    icon: faUserGroup,
    component: Friends,
  },
  {
    path: "/stats",
    label: "Профиль",
    icon: faChartSimple,
    component: Stats,
    mobile: true,
  },
  { path: "/settings", label: "Настройки", icon: faGear, component: Settings },
];

export default routes;
