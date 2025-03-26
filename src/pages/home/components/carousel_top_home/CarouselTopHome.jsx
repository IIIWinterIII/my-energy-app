import "./CarouselTopHome.scss";

import { Link } from "react-router-dom";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Autoplay, Pagination } from "swiper/modules";

import dataEnergy from "../../../../dataEnergy";

function CarouselTopHome() {
  return (
    <div className="carousel-container">
      <h3>Популярные энергетики</h3>
      <Swiper
        loop={true}
        slidesPerView={2}
        spaceBetween={10}
        pagination={{ clickable: false }}
        modules={[Autoplay, Pagination]}
        className="swiper"
        autoplay={{ delay: 5000, disableOnInteraction: false }}
      >
        {dataEnergy.map(({ id, name, image }) => (
          <SwiperSlide key={id} className="slide">
            <Link to={`/product/${id}`}>
            <div className="product-block">
              <img className="img-product" src={image} alt={name} />
              <p className="name-product">{name}</p>
            </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default CarouselTopHome;
