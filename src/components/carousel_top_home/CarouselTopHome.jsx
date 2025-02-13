import "./CarouselTopHome.scss";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import dataEnergy from "../../dataEnergy";

function CarouselTopHome() {
  return (
    <Swiper
      style={{ width: "80%", height: "300px" }}
      slidesPerView={3.3}
      spaceBetween={1}
      pagination={{ clickable: false }}
      modules={[ Pagination]}
      className="mySwiper"
    >
      {dataEnergy.map((item) => (
        <SwiperSlide  key={item.index}>
          <img style={{ width: "150px", height: "auto" }} src={item.image} alt={item.name} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

export default CarouselTopHome;
