import { useId } from "react";
import PropTypes from "prop-types";

// Нарисованная банка в цветах бренда/вкуса — для позиций из базы и записей без фото.

function CanArt({ base, accent, brand = "", flavor = "", className = "" }) {
  const id = useId().replace(/:/g, "");
  const title = (brand || "Energy").toUpperCase();
  const fontSize = Math.min(15, 128 / Math.max(title.length, 4));

  return (
    <svg
      className={`can-image can-art ${className}`}
      viewBox="0 0 100 170"
      role="img"
      aria-label={`${brand} ${flavor}`.trim() || "Энергетик"}
    >
      <defs>
        <linearGradient id={`body-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={base} />
          <stop offset="0.35" stopColor={base} stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="0.7" stopColor={base} />
          <stop offset="1" stopColor="#000" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`lid-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8d9399" />
          <stop offset="0.5" stopColor="#e9edf0" />
          <stop offset="1" stopColor="#7c8288" />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <rect x="18" y="14" width="64" height="146" rx="9" />
        </clipPath>
      </defs>

      <rect x="18" y="14" width="64" height="146" rx="9" fill={base} />
      <g clipPath={`url(#clip-${id})`}>
        {/* Полосы вкуса */}
        <path d="M18 104 L82 74 L82 98 L18 128 Z" fill={accent} />
        <path
          d="M18 134 L82 104 L82 110 L18 140 Z"
          fill={accent}
          opacity="0.55"
        />
        {/* Молния */}
        <path d="M54 26 L38 54 L49 54 L44 72 L62 44 L51 44 Z" fill={accent} />
        <text
          x="50"
          y="88"
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          fill="#fff"
          letterSpacing="0.5"
          transform="rotate(-25 50 88)"
        >
          {title}
        </text>
        <text
          x="50"
          y="153"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
          fill="#fff"
          opacity="0.9"
        >
          {flavor.length > 18 ? `${flavor.slice(0, 17)}…` : flavor}
        </text>
        <rect
          x="18"
          y="14"
          width="64"
          height="146"
          fill={`url(#body-${id})`}
          opacity="0.55"
        />
      </g>
      {/* Крышка */}
      <path
        d="M22 14 Q22 6 32 6 L68 6 Q78 6 78 14 Z"
        fill={`url(#lid-${id})`}
      />
      <rect
        x="20"
        y="12"
        width="60"
        height="4"
        rx="2"
        fill={`url(#lid-${id})`}
      />
      <path
        d="M22 158 L78 158 Q78 166 68 166 L32 166 Q22 166 22 158 Z"
        fill={`url(#lid-${id})`}
      />
    </svg>
  );
}

CanArt.propTypes = {
  base: PropTypes.string.isRequired,
  accent: PropTypes.string.isRequired,
  brand: PropTypes.string,
  flavor: PropTypes.string,
  className: PropTypes.string,
};

export default CanArt;
