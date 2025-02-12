import { Route, Routes } from "react-router-dom";
import "./App.css";
import Nav from "./layouts/nav/Nav";
import routes from "./routes";

function App() {
  return (
    <div className="app">
      <main>
        <Routes>
          {routes.map(({ path, component: Component }, index) => (
            <Route key={index} path={path} element={<Component />} />
          ))}
        </Routes>
      </main>

      <Nav />
    </div>
  );
}

export default App;
