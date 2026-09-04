import notebooks from "../../data/notebooks";
import { useNavigate } from "react-router-dom";

function Sidebar() {

    const navigate = useNavigate();

  return (
    <aside className="sidebar">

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
     <button
  className="create-btn"
  onClick={() => navigate("/notes/create")}
>
  ＋ New Note
</button>

      {/* Navigation */}
      <nav className="main-nav">

        <button className="active">
          🏠 Dashboard
        </button>

        <button>
          📝 All Notes
        </button>

        <button>
          ⭐ Favorites
        </button>

        <button>
          📅 Journal
        </button>

      </nav>

      {/* Notebook section */}
      <div className="section-title">

        <span>NOTEBOOKS</span>

        <button>＋</button>

      </div>

      <div className="notebook-list">

        {notebooks.map((notebook) => (

          <button key={notebook.id}>

            <span
              className={`notebook-dot ${notebook.color}`}
            />

            {notebook.name}

            <span className="count">
              {notebook.count}
            </span>

          </button>

        ))}

      </div>

      {/* Bottom */}
      <div className="sidebar-bottom">

        <button>
          ⚙️ Settings
        </button>

        <div className="profile">

          <div className="avatar">
            S
          </div>

          <div>
            <strong>My Journal</strong>
            <span>Personal space</span>
          </div>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;