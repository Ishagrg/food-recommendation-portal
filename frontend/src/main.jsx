import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "leaflet/dist/leaflet.css";
import "./index.css"; // last, so our styles win
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
