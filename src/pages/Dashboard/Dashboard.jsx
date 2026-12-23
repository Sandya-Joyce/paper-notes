import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getPlannerItems,
  getNotebooks,
  getNotes,
  sortNotesPinnedFirst,
} from "../../data/dataUtils";
import AppShell from "../../components/layout/AppShell";
import Header from "../../components/layout/Header";
import SearchButton from "../../components/layout/SearchButton";
import NoteCard from "../../components/note/NoteCard";
import NotebookCard from "../../components/notebook/NotebookCard";
import Calendar from "../../components/journal/Calendar";
import {
  addDaysToDateKey,
  formatDateKey,
  getJournalDateForNote,
  getTodayDateKey,
} from "../../data/plannerUtils";
import { getTimeOfDay } from "../../data/timeUtils";

function Dashboard() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [notes, setNotes] = useState(getNotes());
  const [notebooks] = useState(getNotebooks);
  const [plannerItems] = useState(getPlannerItems);
  const orderedNotes = sortNotesPinnedFirst(notes);
  const today = getTodayDateKey();
  const timeOfDay = getTimeOfDay(currentTime);
  const todayItems = plannerItems
    .filter((item) => item.date === today)
    .sort((left, right) => left.time.localeCompare(right.time))
    .slice(0, 3);
  const tagCounts = new Map();
  notes.forEach((note) => {
    const tags = Array.isArray(note.tags)
      ? note.tags
      : typeof note.tag === "string"
        ? [note.tag]
        : [];
    tags.forEach((tag) => {
      const normalizedTag = tag.trim().replace(/^#/, "");
      if (normalizedTag) {
        tagCounts.set(normalizedTag, (tagCounts.get(normalizedTag) || 0) + 1);
      }
    });
  });
  const popularTags = [...tagCounts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 8);
  const journalDates = new Set(
    notes.map(getJournalDateForNote).filter(Boolean),
  );
  let streakDate = today;
  if (!journalDates.has(streakDate)) {
    streakDate = addDaysToDateKey(streakDate, -1);
  }
  let journalStreak = 0;
  while (streakDate && journalDates.has(streakDate) && journalStreak < 366) {
    journalStreak += 1;
    streakDate = addDaysToDateKey(streakDate, -1);
  }

  useEffect(() => {
    const intervalId = window.setInterval(
      () => setCurrentTime(new Date()),
      30_000,
    );
    return () => window.clearInterval(intervalId);
  }, []);

  const updateListedNote = (updatedNote) => {
    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === updatedNote.id ? updatedNote : note
      )
    );
  };

  const removeListedNote = (id) => {
    setNotes((currentNotes) => currentNotes.filter((note) => note.id !== id));
  };

  const addListedNote = (note) => {
    setNotes((currentNotes) => [note, ...currentNotes]);
  };

  return (
    <AppShell showNewNote>
      <main className="main">

        {/* HEADER */}
        <Header
          showNewNote={false}
          showWelcome={false}
          showSearch={false}
          showNotifications={false}
          compact
        />

        {/* HERO */}
        <section className={`hero hero--${timeOfDay}`}>
          <img
            className="hero-banner-image"
            src="/journal-garden-banner.svg"
            alt=""
            aria-hidden="true"
          />
          <span className="hero-celestial" aria-hidden="true" />
          <div className="hero-flowers" aria-hidden="true">
            <img
              className="hero-flower hero-flower--one"
              src="/stickers/daisy.svg"
              alt=""
            />
            <img
              className="hero-flower hero-flower--two"
              src="/stickers/daisy.svg"
              alt=""
            />
            <img
              className="hero-flower hero-flower--three"
              src="/stickers/daisy.svg"
              alt=""
            />
          </div>
          <div className="hero-plants" aria-hidden="true">
            <span className="hero-plant hero-plant--one">
              <img src="/stickers/leafy-sprig.svg" alt="" />
              <i />
            </span>
            <span className="hero-plant hero-plant--two">
              <img src="/stickers/leafy-sprig.svg" alt="" />
              <i />
            </span>
          </div>

          <div className="hero-text">

            <span className="small-label">
              {formatDateKey(today, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </span>

            <h3>Good {timeOfDay}!</h3>

            <p>
              A little space to notice your day. Keep your plans gentle, your
              thoughts close, and the small moments worth remembering.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="write-btn"
                onClick={() =>
                  navigate(
                    `/notes/create?category=daily&journalDate=${today}`,
                  )
                }
              >
                ✎ Write today's entry
              </button>
              <button
                type="button"
                className="hero-planner-link"
                onClick={() => navigate(`/planner?date=${today}`)}
              >
                Open planner →
              </button>
            </div>

          </div>

        </section>

        <div className="dashboard-search">
          <SearchButton />
          <button
            type="button"
            className="notification-btn"
            title="Notifications"
            aria-label="Notifications"
          >
            🔔
          </button>
        </div>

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

              <button
                type="button"
                className="view-all"
                onClick={() => navigate("/notes")}
              >
                View all →
              </button>

            </div>

            <div className="note-grid">

              {orderedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  notebookCover={
                    notebooks.find(
                      (notebook) =>
                        notebook.name.trim().toLowerCase() ===
                        note.category?.toLowerCase(),
                    )?.cover
                  }
                  onClick={() => navigate(`/notes/${note.id}`)}
                  onNoteChange={updateListedNote}
                  onNoteDelete={removeListedNote}
                  onNoteDuplicate={addListedNote}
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

              <button
                type="button"
                className="view-all"
                onClick={() => navigate("/notebooks")}
              >
                View all →
              </button>

            </div>

            <div className="notebooks-grid">

              {notebooks.map((notebook) => (
                <NotebookCard
                  key={notebook.id}
                  notebook={notebook}
                  noteCount={notes.filter(
                    (note) =>
                      note.category?.trim().toLowerCase() ===
                      notebook.name.trim().toLowerCase(),
                  ).length}
                />
              ))}

            </div>

          </section>

          {/* RIGHT */}
          <aside className="right-panel">

            <div className="paper-widget dashboard-today-plan">
              <div className="widget-header">
                <h3>Today's little plan</h3>
                <span>{plannerItems.filter((item) => item.date === today).length}</span>
              </div>
              {todayItems.length ? (
                <ul>
                  {todayItems.map((item) => (
                    <li key={item.id} className={item.completed ? "complete" : ""}>
                      {item.time && <time>{item.time}</time>}
                      <span>{item.title}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dashboard-widget-empty">
                  No plans for today. Keep the page open and easy.
                </p>
              )}
              <button
                type="button"
                className="dashboard-widget-link"
                onClick={() => navigate(`/planner?date=${today}`)}
              >
                See the whole day →
              </button>
            </div>

            <Calendar plannerItems={plannerItems} notes={notes} />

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

                {popularTags.length ? (
                  popularTags.map(([tag, count]) => (
                    <span key={tag} title={`${count} note${count === 1 ? "" : "s"}`}>
                      #{tag}
                    </span>
                  ))
                ) : (
                  <span className="empty-tag-label">Add tags to your notes</span>
                )}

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

                <strong>{journalStreak} day{journalStreak === 1 ? "" : "s"}</strong>

                <p>
                  {journalStreak
                    ? "A little writing, one day at a time."
                    : "Write an entry to start your gentle streak."}
                </p>

              </div>

              <div className="streak-arrow">
                →
              </div>

            </div>

          </aside>

        </div>

      </main>
    </AppShell>
  );
}

export default Dashboard;