import { Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard/Dashboard";
import Notes from "./pages/Notes/Notes";
import CreateNote from "./pages/Notes/CreateNote";
import NotePage from "./pages/Notes/NotePage";
import CreateNotebook from "./pages/Notebooks/CreateNotebook";
import Notebooks from "./pages/Notebooks/Notebooks";
import Settings from "./pages/Settings/Settings";
import Planner from "./pages/Planner/Planner";

function App() {
  return (
    <Routes>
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
    </Routes>
  );
}

export default App;