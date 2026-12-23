import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import ProfileSection from "../profile/ProfileSection";
import { getNotebooks, getNotes } from "../../data/dataUtils";

const NOTEBOOK_ICONS = {
  personal: "📔",
  work: "💼",
  learning: "📚",
  ideas: "💡",
};

const NOTEBOOK_ICON_COLORS = {
  personal: "#E5A878",
  work: "#91B9D5",
  learning: "#9BBF92",
  ideas: "#C49BC5",
};

function Sidebar({
  showNewNote = true,
  mobileOpen = false,
  onNavigate = () => {},
}) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [notebooks] = useState(getNotebooks);
  const [notes] = useState(getNotes);
  const [notebooksExpanded, setNotebooksExpanded] = useState(true);
  const selectedCategory = new URLSearchParams(search).get("category");
  const dashboardActive = pathname === "/";
  const notesActive = pathname.startsWith("/notes") && !selectedCategory;
  const favoritesActive = pathname === "/favorites";
  const journalActive = pathname === "/journal";
  const plannerActive = pathname === "/planner";
  const settingsActive = pathname === "/settings";
  const navigateTo = (path) => {
    navigate(path);
    onNavigate();
  };

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onNavigate();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen, onNavigate]);

  return (
    <aside
      className={`sidebar ${mobileOpen ? "active" : ""}`}
      id="app-sidebar"
      aria-label="Main navigation"
    >

      {/* Logo */}
      <div className="brand">

        <div className="brand-icon">
          📓
        </div>

        <div>
          <h1>PaperNotes</h1>
          <span>Your little notebook</span>
        </div>

      </div>

      {/* New Note */}
      {showNewNote && (
        <button
          className="create-btn"
          onClick={() => navigateTo("/notes/create")}
        >
          ＋ New Note
        </button>
      )}

      {/* Navigation */}
      <nav className="main-nav">
        <button
          type="button"
          className={dashboardActive ? "active" : ""}
          aria-current={dashboardActive ? "page" : undefined}
          onClick={() => navigateTo("/")}
        >
          🏠 Dashboard
        </button>

        <button
          type="button"
          className={notesActive ? "active" : ""}
          aria-current={notesActive ? "page" : undefined}
          onClick={() => navigateTo("/notes")}
        >
          📝 All Notes
        </button>

        <button
          type="button"
          className={favoritesActive ? "active" : ""}
          aria-current={favoritesActive ? "page" : undefined}
          onClick={() => navigateTo("/favorites")}
        >
          ⭐ Favorites
        </button>

        <button
          type="button"
          className={journalActive ? "active" : ""}
          aria-current={journalActive ? "page" : undefined}
          onClick={() => navigateTo("/journal")}
        >
          📅 Journal
        </button>
        <button
          type="button"
          className={plannerActive ? "active" : ""}
          aria-current={plannerActive ? "page" : undefined}
          onClick={() => navigateTo("/planner")}
        >
          🗓 Planner
        </button>

      </nav>

      {/* Notebook section */}
      <div className="section-title">
        <button
          type="button"
          className="section-title-toggle"
          aria-label={`${notebooksExpanded ? "Collapse" : "Expand"} notebooks`}
          aria-expanded={notebooksExpanded}
          aria-controls="sidebar-notebook-list"
          onClick={() => setNotebooksExpanded((expanded) => !expanded)}
        >
          <span>NOTEBOOKS</span>
          <span className="section-title-chevron" aria-hidden="true">
            ⌄
          </span>
        </button>

        <button
          type="button"
          aria-label="Create notebook"
          onClick={() => navigateTo("/notebooks/create")}
        >
          ＋
        </button>

      </div>

      <button
        type="button"
        className={`sidebar-notebooks-browse ${pathname === "/notebooks" ? "active" : ""}`}
        aria-current={pathname === "/notebooks" ? "page" : undefined}
        onClick={() => navigateTo("/notebooks")}
      >
        <BookOpen size={15} aria-hidden="true" />
        <span>Browse all notebooks</span>
        <ArrowRight size={14} aria-hidden="true" />
      </button>

      <div
        id="sidebar-notebook-list"
        className="notebook-list"
        hidden={!notebooksExpanded}
      >

        {notebooks.map((notebook) => {
          const category = notebook.name.trim().toLowerCase();
          const isActive =
            pathname === "/notes" && selectedCategory === category;
          const iconColor = notebook.color?.startsWith("#")
            ? notebook.color
            : NOTEBOOK_ICON_COLORS[category] || "#E7C36D";

          return (
            <div className="notebook-list-row" key={notebook.id}>
              <button
              type="button"
              className={`notebook-list-open ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
              onClick={() =>
                navigateTo(
                  `/notes?category=${encodeURIComponent(category)}`,
                )
              }
            >
              <span
                className="notebook-icon"
                style={{ backgroundColor: iconColor }}
                aria-hidden="true"
              >
                {NOTEBOOK_ICONS[category] || "📓"}
              </span>

              {notebook.name}

              <span className="count">
                {
                  notes.filter(
                    (note) =>
                      note.category?.toLowerCase() === category,
                  ).length
                }
              </span>
              </button>
            </div>
          );
        })}

      </div>

      {/* Bottom */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className={settingsActive ? "active" : ""}
          aria-current={settingsActive ? "page" : undefined}
          onClick={() => navigateTo("/settings")}
        >
          ⚙️ Settings
        </button>

        <ProfileSection />

      </div>

    </aside>
  );
}

export default Sidebar;
