import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import SpaRoot from "@/SpaRoot";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SpaRoot />
  </StrictMode>,
);
