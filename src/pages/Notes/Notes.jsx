import { useNavigate } from "react-router-dom";
import { getNotes } from "../../data/dataUtils";
import NoteCard from "../../components/note/NoteCard";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import { useState } from "react";

function Notes() {
  const navigate = useNavigate();
  const [notes] = useState(getNotes());
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = [
    "all",
    "personal",
    "work",
    "learning",
    "ideas",
    "daily",
    "gratitude",
  ];

  const filteredNotes =
    selectedCategory === "all"
      ? notes
      : notes.filter((note) => note.category === selectedCategory);

  // Map color IDs to hex values for NoteCard
  const colorMap = {
    yellow: "#FFF1A8",
    blue: "#C9E1EF",
    pink: "#F2CBD3",
    green: "#C8E6C9",
    lavender: "#E1BEE7",
    peach: "#FFCC80",
  };

  return (
    <div className="paper-app">
      <Sidebar />
      
      <main className="main">
        <Header />
        
        <section className="notes-page-container">
          <div className="notes-header">
            <div>
              <span className="small-label">YOUR NOTES</span>
              <h2>All Notes</h2>
              <p className="notes-count">{filteredNotes.length} note{filteredNotes.length !== 1 ? "s" : ""}</p>
            </div>
            <button
              className="write-btn"
              onClick={() => navigate("/notes/create")}
            >
              ✎ New Note
            </button>
          </div>

          <div className="category-filter">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-tab ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No notes yet</p>
              <p className="empty-subtitle">
                {selectedCategory === "all"
                  ? "Start creating your first note!"
                  : `No notes in ${selectedCategory} category yet`}
              </p>
              <button
                className="write-btn"
                onClick={() => navigate("/notes/create")}
              >
                ✎ Create a Note
              </button>
            </div>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <div key={note.id} onClick={() => navigate(`/notes/${note.id}`)}>
                  <NoteCard
                    {...note}
                    color={colorMap[note.color] || "#FFF1A8"}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Notes;