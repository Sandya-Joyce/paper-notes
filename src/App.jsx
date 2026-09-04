import { Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard/Dashboard";
import Notes from "./pages/Notes/Notes";
import CreateNote from "./pages/Notes/CreateNote";
import CreateNotebook from "./pages/Notebooks/CreateNotebook";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/notes" element={<Notes />} />
      <Route path="/notes/new" element={<Notes />} />
      <Route path="/notes/create" element={<CreateNote />} />
      <Route path="/notebooks/create" element={<CreateNotebook />} />
    </Routes>
  );
}

export default App;