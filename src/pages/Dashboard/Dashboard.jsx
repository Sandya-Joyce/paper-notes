import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Bird, Leaf, Sparkles } from "lucide-react";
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
  const [celestialAwake, setCelestialAwake] = useState(false);
  const reduceMotion = useReducedMotion();
  const orderedNotes = sortNotesPinnedFirst(notes);
  const today = getTodayDateKey();
  const timeOfDay = getTimeOfDay(currentTime);
  const celestialIsMoon = timeOfDay === "night";
  const celestialMotion = {
    morning: { y: [10, -2, 0], scale: [0.94, 1.04, 1] },
    afternoon: { y: [0, -5, 0], scale: [1, 1.035, 1] },
    evening: { y: [0, 7, 0], scale: [1, 0.97, 1] },
    night: { y: [0, -5, 0], rotate: [-3, 3, -3], scale: [1, 1.025, 1] },
  }[timeOfDay];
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
            src="/journal-garden-banner.svg?v=2"
            alt=""
            aria-hidden="true"
          />
          <div className="hero-watermark" aria-hidden="true">
            <img className="hero-watermark--cat" src="/stickers/sleepy-cat.svg" alt="" />
            <img className="hero-watermark--heart" src="/stickers/heart-pillow.svg" alt="" />
          </div>
          <motion.button
            type="button"
            className="hero-celestial"
            aria-label={`${celestialIsMoon ? "Moon" : "Sun"} for ${timeOfDay}. ${celestialAwake ? "Dim glow" : "Brighten glow"}`}
            aria-pressed={celestialAwake}
            title={celestialAwake ? "Dim the glow" : "Brighten the glow"}
            onClick={() => setCelestialAwake((awake) => !awake)}
            animate={reduceMotion ? { y: 0, scale: 1, rotate: 0 } : celestialMotion}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 6, repeat: Infinity, ease: "easeInOut" }
            }
            whileHover={reduceMotion ? undefined : { scale: 1.1, rotate: celestialIsMoon ? 8 : -6 }}
            whileTap={reduceMotion ? undefined : { scale: 0.92 }}
          />
          <div className="hero-flowers" aria-hidden="true">
            <img
              className="hero-flower hero-flower--one"
              src="/stickers/hero-flower-stem.svg"
              alt=""
            />
            <img
              className="hero-flower hero-flower--two"
              src="/stickers/hero-flower-pink-stem.svg"
              alt=""
            />
            <img
              className="hero-flower hero-flower--three"
              src="/stickers/hero-flower-stem.svg"
              alt=""
            />
            <img className="hero-flower hero-flower--four" src="/stickers/hero-flower-pink-stem.svg" alt="" />
            <img className="hero-flower hero-flower--five" src="/stickers/hero-flower-stem.svg" alt="" />
            <img className="hero-flower hero-flower--six" src="/stickers/hero-flower-pink-stem.svg" alt="" />
            <img className="hero-flower hero-flower--seven" src="/stickers/hero-flower-stem.svg" alt="" />
          </div>
          <div className="hero-garden-moment" aria-hidden="true">
              <motion.span
                className="hero-garden-ripple"
                animate={reduceMotion ? { opacity: 0.12 } : { scale: [0.75, 1.65], opacity: [0.12, 0.38, 0.12] }}
                transition={reduceMotion ? { duration: 0 } : { duration: 8, repeat: Infinity, ease: "easeInOut" }}
              />
              {!reduceMotion && (
                <>
                  <motion.span
                    className="hero-breeze-trail hero-breeze-trail--one"
                    animate={{ x: [-170, 340], y: [0, -8, 4, 0], opacity: [0, 0.32, 0.18, 0], scaleX: [0.65, 1, 0.85] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.span
                    className="hero-breeze-trail hero-breeze-trail--two"
                    animate={{ x: [240, -300], y: [0, 6, -5, 0], opacity: [0, 0.22, 0.12, 0], scaleX: [0.8, 1, 0.6] }}
                    transition={{ duration: 19, delay: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                  {[
                    { left: "23%", top: "72%", delay: 0.2 },
                    { left: "39%", top: "22%", delay: 2.2 },
                    { left: "54%", top: "53%", delay: 4.1 },
                    { left: "67%", top: "76%", delay: 1.1 },
                    { left: "78%", top: "23%", delay: 3.2 },
                    { left: "92%", top: "51%", delay: 5.2 },
                  ].map((pollen, index) => (
                    <motion.span
                      key={`pollen-${index}`}
                      className="hero-pollen"
                      style={{ left: pollen.left, top: pollen.top }}
                      animate={{ x: [0, -18, 16, 0], y: [0, -25, -48, 0], opacity: [0, 0.78, 0.36, 0], scale: [0.35, 1, 0.7, 0.35] }}
                      transition={{ duration: 11 + index % 3, delay: pollen.delay, repeat: Infinity, ease: "easeInOut" }}
                    />
                  ))}
                </>
              )}
              {[
                { icon: Leaf, left: "34%", top: "62%", x: -35, y: -34, rotate: -30, delay: 0 },
                { icon: Sparkles, left: "47%", top: "35%", x: -18, y: -44, rotate: 12, delay: 1.4 },
                { icon: Leaf, left: "60%", top: "67%", x: -40, y: -30, rotate: 34, delay: 2.8 },
                { icon: Sparkles, left: "73%", top: "39%", x: -16, y: -46, rotate: -12, delay: 4.2 },
                { icon: Leaf, left: "86%", top: "64%", x: -30, y: -36, rotate: -25, delay: 5.6 },
                { icon: Bird, left: "80%", top: "27%", x: -48, y: -8, rotate: 5, delay: 3.1, bird: true },
              ].map(({ icon: Icon, left, top, x, y, rotate, delay, bird }, index) => (
                <motion.span
                  key={index}
                  className={`hero-garden-particle ${bird ? "is-bird" : index % 2 ? "is-sparkle" : "is-leaf"}`}
                  style={{ left, top }}
                  animate={reduceMotion
                    ? { opacity: 0.18 }
                    : { x: [0, x, x - 8, 0], y: [0, y, y - 8, 0], scale: [0.72, 1.05, 0.8, 0.72], opacity: [0.22, 0.78, 0.3, 0.22], rotate: [0, rotate, rotate + 10, 0] }}
                  transition={{ duration: 7.5, delay: reduceMotion ? 0 : delay, repeat: reduceMotion ? 0 : Infinity, ease: "easeInOut" }}
                >
                  <Icon size={index % 2 ? 17 : 22} strokeWidth={index % 2 ? 1.8 : 1.6} />
                </motion.span>
              ))}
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
