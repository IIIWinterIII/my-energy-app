import { useLocation, useNavigate } from "react-router-dom";

import "./ProductDetails.scss";

import dataEnergy from "../../dataEnergy";

function ProductDetails() {
  const navigate = useNavigate();
  let { pathname } = useLocation();
  let idProduct = pathname.replace(/[^\d]/g, "");
  let productById = dataEnergy.filter(({ id }) => id == idProduct);

  const product = productById[0];
  console.log(product);

  if (!product) {
    return <div>Продукт не найден</div>;
  }

  return (
    <div>
      <button onClick={() => navigate(-1)}>Назад</button>
      <div>
        <img style={{ width: 350 }} src={product.image} alt={product.name} />
        <h1>{product.name}</h1>
        <p>Бренд: {product.brand}</p>
        <p>Объём: {product.volume} </p>
        <div>
          <p>Уровень энергии</p>
          <p>Кофеин: {product.caffeine}</p>
          <p>Таурин: {product.taurine}</p>
          <p>Сахар: {product.sugar}</p>
        </div>
        <div>
          <p>Описание:</p>
          <p>{product.description}</p>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
