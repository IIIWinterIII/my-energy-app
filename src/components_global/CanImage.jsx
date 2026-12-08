import PropTypes from "prop-types";

import CanArt from "./CanArt";
import { resolveImage } from "../dataEnergy";
import { artFromText, parseArt } from "../utils/canArt";

// Фото банки, нарисованная банка из базы или нарисованная банка-заглушка.
function CanImage({ image, alt, brand = "", flavor = "", className = "" }) {
  const art = parseArt(image);
  const src = art ? "" : resolveImage(image);

  if (!src) {
    const colors = art ?? artFromText(brand || alt);
    return (
      <CanArt
        base={colors.base}
        accent={colors.accent}
        brand={brand}
        flavor={flavor}
        className={className}
      />
    );
  }

  return (
    <img
      className={`can-image ${className}`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable="false"
    />
  );
}

CanImage.propTypes = {
  image: PropTypes.string,
  alt: PropTypes.string.isRequired,
  brand: PropTypes.string,
  flavor: PropTypes.string,
  className: PropTypes.string,
};

export default CanImage;
