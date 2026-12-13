import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import { AppProvider } from "./context/AppProvider.jsx";
import { EVIDENCE } from "../shared/evidence.js";
import "./style.css";

const root = document.getElementById("root");
if (!root) throw new Error("Không tìm thấy phần tử #root.");

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider overrides={{ evidenceList: EVIDENCE }}>
        <App />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
);
