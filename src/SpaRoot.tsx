import { BrowserRouter } from "react-router-dom";
import App from "@/App";
import "@/styles/index.css";

/** Shared root: used by Vite (main.tsx) and by the Next.js preview host. */
export default function SpaRoot() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
