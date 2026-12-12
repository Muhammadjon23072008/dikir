import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/screens.css";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => void navigator.serviceWorker.register("./sw.js"));
  // Asks the browser not to clear the progress when the phone runs low on space.
  void navigator.storage?.persist?.();
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
