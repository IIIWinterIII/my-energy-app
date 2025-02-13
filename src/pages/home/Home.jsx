import "./Home.scss"

import Search from "../../components/search/Search";
import CarouselTopHome from "../../components/carousel_top_home/CarouselTopHome";


function Home() {
    return (
        <div className="home-container">
            <Search />
            <CarouselTopHome />
            <h1>Home</h1>
        </div>
    );
}

export default Home;