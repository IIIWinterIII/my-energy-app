import "./Home.scss"

import Search from "./components/search/Search";
import CarouselTopHome from "./components/carousel_top_home/CarouselTopHome";


function Home() {
    return (
        <div className="home-container">
            <Search />
            <CarouselTopHome />
            
        </div>
    );
}

export default Home;