import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";

import CanImage from "../../../../components_global/CanImage";
import { useCanColor } from "../../../../hooks/useImageColor";
import "./CarouselTopHome.scss";

function CarouselCard({ item: { id, name, brand, flavor, image } }) {
  const color = useCanColor(image, brand);
  return (
    <Link
      to={`/product/${id}`}
      className="carousel-card"
      style={color ? { "--can-color": color } : undefined}
    >
      <CanImage image={image} alt={name} brand={brand} flavor={flavor} />
      <span className="carousel-caption">
        <span className="carousel-brand">{brand}</span>
        <span className="carousel-name">{flavor || name}</span>
      </span>
    </Link>
  );
}

CarouselCard.propTypes = {
  item: PropTypes.object.isRequired,
};

// Горизонтальная лента избранного — листается пальцем.
function CarouselTopHome({ items }) {
  return (
    <section className="carousel-container">
      <div className="carousel-head">
        <h2 className="section-title">
          <FontAwesomeIcon icon={faHeart} /> Любимые
        </h2>
        <Link to="/favorite" className="carousel-more">
          Все
        </Link>
      </div>
      <Swiper
        modules={[FreeMode]}
        freeMode={{ enabled: true, sticky: false }}
        slidesPerView="auto"
        spaceBetween={12}
        slidesOffsetBefore={16}
        slidesOffsetAfter={16}
        breakpoints={{ 1024: { slidesOffsetBefore: 0, slidesOffsetAfter: 0 } }}
        className="carousel"
      >
        {items.map((item) => (
          <SwiperSlide key={item.id} className="carousel-slide">
            <CarouselCard item={item} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}

CarouselTopHome.propTypes = {
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default CarouselTopHome;
