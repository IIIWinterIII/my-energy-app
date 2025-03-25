import "./App.css";

import { Route, Routes } from "react-router-dom";

import Nav from "./layouts/nav/Nav";

import routes from "./routes";

import ProductDetails from "./pages/product_details/ProductDetails";

function App() {
  return (
    <div className="app">
      <main>
        <Routes>
          {routes.map(({ path, component: Component }, index) => (
            <Route key={index} path={path} element={<Component />} />
          ))}
          <Route path="/product/:id" element={<ProductDetails />} />
        </Routes>
      </main>
      <Nav />
    </div>
  );
}

export default App;
