import { faHeart, faHouseChimney, faPlus, faSliders, faStarHalfStroke } from "@fortawesome/free-solid-svg-icons"

import Home from "./pages/home/Home.jsx"
import Favorite from "./pages/favorite/Favorite.jsx"
import Add from "./pages/add/Add.jsx"
import Top from "./pages/top/Top.jsx"
import Slidebar from "./pages/slidebar/Slidebar.jsx"

const routes = [
    {
        path: "/",
        icon: faHouseChimney,
        component: Home,
    },
    {
        path: "/favorite",
        icon: faHeart,
        component: Favorite,
    },
    {
        path: "/add",
        icon: faPlus,
        component: Add,
    },
    {
        path: "/top",
        icon: faStarHalfStroke,
        component: Top,
    },
    {
        path: "/slidebar",
        icon: faSliders,
        component: Slidebar,
    },
]

export default routes