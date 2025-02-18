import "./CarouselTopHome.scss";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import dataEnergy from "../../../../dataEnergy";

function CarouselTopHome() {
  return (
    <div className="carousel-container">
      <h3>Популярные энергетики</h3>
      <Swiper
        slidesPerView={2}
        spaceBetween={10}
        pagination={{ clickable: false }}
        modules={[Pagination]}
        className="swiper"
      >
        {dataEnergy.map(({ id, name, image }) => (
          <SwiperSlide key={id} className="slide">
            <div className="product-block">
              <img className="img-product" src={image} alt={name} />
              <p className="name-product">{name}</p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default CarouselTopHome;
