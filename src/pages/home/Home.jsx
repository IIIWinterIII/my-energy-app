import "./Home.scss"

import Search from "./components/search/Search";
import CarouselTopHome from "./components/carousel_top_home/CarouselTopHome";
import AllProductsFeed from "./components/all_products_feed/AllProductsFeed";


function Home() {
    return (
        <div className="home-container">
            <Search />
            <CarouselTopHome />
            <AllProductsFeed />
            
        </div>
    );
}

export default Home;