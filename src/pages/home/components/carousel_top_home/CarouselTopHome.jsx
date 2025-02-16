// import "./CarouselTopHome.scss";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import dataEnergy from "../../../../dataEnergy";

function CarouselTopHome() {
  return (
    <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
      <Swiper
        style={{ width: "85%", height: "300px" }}
        slidesPerView={3.2}
        spaceBetween={10}
        pagination={{ clickable: false }}
        modules={[Pagination]}
        className="mySwiper"
      >
        {dataEnergy.map(({ id, name, image }) => (
          <SwiperSlide key={id} style={{ width: "100px" }}>
            <div>
              <img
                style={{ width: "150px", height: "auto" }}
                className=" object-cover"
                src={image}
                alt={name}
              />
              <p>{name}</p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default CarouselTopHome;
