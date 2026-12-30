import React from "react";
import { createRoot } from "react-dom/client";
import Game from "../app/page";
import "../app/globals.css";

const root = typeof document === "undefined" ? null : document.getElementById("root");
if (root) createRoot(root).render(
  <React.StrictMode><Game /></React.StrictMode>
);
