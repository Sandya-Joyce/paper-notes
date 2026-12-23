import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { AuthProvider } from "./auth/AuthContext";

import "./styles/tailwind.css";
import "./styles/variables.css";
import "./styles/paper.css";
import "./styles/typography.css";
import "./styles/planner.css";
import "./styles/responsive.css";
import "./styles/create-forms.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
