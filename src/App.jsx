import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import Login from "./pages/Auth/Login";

import Dashboard from "./pages/Dashboard/Dashboard";
import Notes from "./pages/Notes/Notes";
import CreateNote from "./pages/Notes/CreateNote";
import NotePage from "./pages/Notes/NotePage";
import CreateNotebook from "./pages/Notebooks/CreateNotebook";
import Notebooks from "./pages/Notebooks/Notebooks";
import Settings from "./pages/Settings/Settings";
import Planner from "./pages/Planner/Planner";

function RequireAuth() {
  const { session } = useAuth();
  const location = useLocation();
  return session ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/notes/new" element={<Notes />} />
        <Route path="/favorites" element={<Notes favoritesOnly />} />
        <Route path="/journal" element={<Notes journalOnly />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/notes/create" element={<CreateNote />} />
        <Route path="/notes/:id" element={<NotePage />} />
        <Route path="/notebooks" element={<Notebooks />} />
        <Route path="/notebooks/create" element={<CreateNotebook />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
