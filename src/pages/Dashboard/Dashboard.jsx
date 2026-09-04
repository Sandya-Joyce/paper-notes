import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import NoteCard from "../../components/note/NoteCard";
import NotebookCard from "../../components/notebook/NotebookCard";
import Calendar from "../../components/journal/Calendar";

import notes from "../../data/notes";
import notebooks from "../../data/notebooks";

function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="paper-app">

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN */}
      <main className="main">

        {/* HEADER */}
        <Header />

        {/* HERO */}
        <section className="hero">

          <div className="hero-text">

            <span className="small-label">
              TODAY'S JOURNAL
            </span>

            <h3>
              A beautiful day to
              <br />
              write something down.
            </h3>

            <p>
              Capture your thoughts, ideas and little
              moments before they disappear.
            </p>

           <button
  className="write-btn"
  onClick={() => navigate("/notes/create")}
>
  ✎ Start writing
</button>

          </div>

          <div className="hero-doodle">
            <div className="sun">☀</div>
            <div className="flower">✿</div>
            <div className="spark">✦</div>
          </div>

        </section>

        {/* DASHBOARD GRID */}
        <div className="dashboard-grid">

          {/* LEFT */}
          <section className="dashboard-left">

            {/* RECENT NOTES */}
            <div className="section-header">

              <div>
                <span className="small-label">
                  YOUR NOTES
                </span>

                <h3>
                  Recent notes
                </h3>
              </div>

              <button className="view-all">
                View all →
              </button>

            </div>

            <div className="note-grid">

              {notes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                />
              ))}

            </div>

            {/* NOTEBOOKS */}
            <div className="section-header notebooks-heading">

              <div>
                <span className="small-label">
                  YOUR COLLECTIONS
                </span>

                <h3>
                  Notebooks
                </h3>
              </div>

              <button className="view-all">
                View all →
              </button>

            </div>

            <div className="notebooks-grid">

              {notebooks.map((notebook) => (
                <NotebookCard
                  key={notebook.id}
                  notebook={notebook}
                />
              ))}

            </div>

          </section>

          {/* RIGHT */}
          <aside className="right-panel">

            {/* CALENDAR */}
            <Calendar />

            {/* TAGS */}
            <div className="paper-widget">

              <div className="widget-header">

                <h3>
                  Popular tags
                </h3>

                <button>
                  •••
                </button>

              </div>

              <div className="tags">

                <span>#personal</span>
                <span>#react</span>
                <span>#ideas</span>
                <span>#learning</span>
                <span>#daily</span>
                <span>#work</span>

              </div>

            </div>

            {/* STREAK */}
            <div className="streak-card">

              <div className="streak-icon">
                🔥
              </div>

              <div>

                <span>
                  WRITING STREAK
                </span>

                <strong>
                  7 days
                </strong>

                <p>
                  Keep the ink flowing!
                </p>

              </div>

              <div className="streak-arrow">
                →
              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}

export default Dashboard;