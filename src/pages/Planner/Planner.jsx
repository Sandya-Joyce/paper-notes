import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import Header from "../../components/layout/Header";
import { PaperAlert } from "../../components/feedback/PaperFeedback";
import {
  deleteGoal,
  deletePlannerItem,
  getGoals,
  getNotebooks,
  getNotes,
  getPlannerItems,
  saveGoal,
  savePlannerItem,
  updateGoal,
  updatePlannerItem,
} from "../../data/dataUtils";
import {
  addDaysToDateKey,
  addMonthsToDateKey,
  formatDateKey,
  getJournalDateForNote,
  getMonthCells,
  getMonthLabel,
  getTodayDateKey,
  getWeekDateKeys,
  isValidDateKey,
} from "../../data/plannerUtils";

const EMPTY_ENTRY = {
  title: "",
  kind: "task",
  time: "",
  description: "",
  noteId: "",
  notebookId: "",
};

const EMPTY_GOAL = {
  title: "",
  description: "",
  targetDate: "",
  notebookId: "",
};

function PlannerEntryList({ items, notes, onToggle, onDelete, onOpenNote }) {
  if (items.length === 0) {
    return (
      <div className="planner-empty">
        <span aria-hidden="true">✦</span>
        <p>Nothing planned yet. Leave a little room for the unexpected.</p>
      </div>
    );
  }

  return (
    <ul className="planner-entry-list">
      {items.map((item) => {
        const linkedNote = notes.find((note) => note.id === item.noteId);
        return (
          <li
            key={item.id}
            className={`planner-entry ${item.completed ? "is-complete" : ""}`}
          >
            <label className="planner-entry-check">
              <input
                type="checkbox"
                checked={item.completed}
                aria-label={
                  item.completed
                    ? `Mark ${item.title} incomplete`
                    : `Mark ${item.title} complete`
                }
                onChange={() => onToggle(item)}
              />
            </label>
            <div className="planner-entry-copy">
              <div className="planner-entry-title-row">
                {item.time && <time>{item.time}</time>}
                <strong>{item.title}</strong>
                <span className={`planner-entry-kind kind-${item.kind}`}>
                  {item.kind === "event" ? "Moment" : "Task"}
                </span>
              </div>
              {item.description && <p>{item.description}</p>}
              {linkedNote && (
                <button
                  type="button"
                  className="planner-note-link"
                  onClick={() => onOpenNote(linkedNote.id)}
                >
                  Read linked journal: {linkedNote.title || "Untitled"}
                </button>
              )}
            </div>
            <button
              type="button"
              className="planner-entry-delete"
              aria-label={`Delete ${item.title}`}
              onClick={() => onDelete(item.id)}
            >
              ×
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Planner() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryDate = searchParams.get("date");
  const [selectedDate, setSelectedDate] = useState(() =>
    isValidDateKey(queryDate) ? queryDate : getTodayDateKey(),
  );
  const [view, setView] = useState("day");
  const [items, setItems] = useState(getPlannerItems);
  const [goals, setGoals] = useState(getGoals);
  const [notes] = useState(getNotes);
  const [notebooks] = useState(getNotebooks);
  const [entryDraft, setEntryDraft] = useState(EMPTY_ENTRY);
  const [goalDraft, setGoalDraft] = useState(EMPTY_GOAL);
  const [errorMessage, setErrorMessage] = useState(() =>
    queryDate && !isValidDateKey(queryDate)
      ? "That planner date is invalid. Showing today instead."
      : "",
  );

  useEffect(() => {
    if (isValidDateKey(queryDate)) setSelectedDate(queryDate);
  }, [queryDate]);

  const today = getTodayDateKey();
  const monthCells = useMemo(() => getMonthCells(selectedDate), [selectedDate]);
  const weekDates = useMemo(
    () => getWeekDateKeys(selectedDate),
    [selectedDate],
  );
  const selectedItems = useMemo(
    () =>
      items
        .filter((item) => item.date === selectedDate)
        .sort(
          (left, right) =>
            left.time.localeCompare(right.time) ||
            left.title.localeCompare(right.title),
        ),
    [items, selectedDate],
  );
  const journalEntries = useMemo(
    () =>
      notes.filter((note) => getJournalDateForNote(note) === selectedDate),
    [notes, selectedDate],
  );
  const periodLabel =
    view === "month"
      ? getMonthLabel(selectedDate)
      : view === "week"
        ? `${formatDateKey(weekDates[0], { month: "short", day: "numeric" })} – ${formatDateKey(weekDates[6], { month: "short", day: "numeric", year: "numeric" })}`
        : formatDateKey(selectedDate, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          });

  const changeDate = (dateKey) => {
    if (!isValidDateKey(dateKey)) {
      setErrorMessage("Choose a valid calendar date.");
      return;
    }

    setSelectedDate(dateKey);
    setErrorMessage("");
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set("date", dateKey);
      return next;
    }, { replace: true });
  };

  const shiftDate = (direction) => {
    const nextDate =
      view === "month"
        ? addMonthsToDateKey(selectedDate, direction)
        : addDaysToDateKey(selectedDate, direction * (view === "week" ? 7 : 1));
    if (nextDate) changeDate(nextDate);
  };

  const refreshPlannerData = () => {
    setItems(getPlannerItems());
    setGoals(getGoals());
  };

  const handleCreateEntry = (event) => {
    event.preventDefault();
    if (!entryDraft.title.trim()) {
      setErrorMessage("Give your plan a short title first.");
      return;
    }

    try {
      savePlannerItem({
        ...entryDraft,
        title: entryDraft.title.trim(),
        date: selectedDate,
        noteId: entryDraft.noteId ? Number(entryDraft.noteId) : null,
        notebookId: entryDraft.notebookId
          ? Number(entryDraft.notebookId)
          : null,
      });
      setEntryDraft(EMPTY_ENTRY);
      setErrorMessage("");
      refreshPlannerData();
    } catch (error) {
      console.error("Could not save planner entry.", error);
      setErrorMessage("Could not save that plan. Check your browser storage and try again.");
    }
  };

  const handleToggleEntry = (item) => {
    try {
      updatePlannerItem(item.id, { completed: !item.completed });
      refreshPlannerData();
    } catch (error) {
      console.error("Could not update planner entry.", error);
      setErrorMessage("Could not update that plan. Please try again.");
    }
  };

  const handleDeleteEntry = (id) => {
    try {
      deletePlannerItem(id);
      refreshPlannerData();
    } catch (error) {
      console.error("Could not delete planner entry.", error);
      setErrorMessage("Could not delete that plan. Please try again.");
    }
  };

  const handleCreateGoal = (event) => {
    event.preventDefault();
    if (!goalDraft.title.trim()) {
      setErrorMessage("Give your goal a short title first.");
      return;
    }

    if (goalDraft.targetDate && !isValidDateKey(goalDraft.targetDate)) {
      setErrorMessage("Choose a valid goal date.");
      return;
    }

    try {
      saveGoal({
        ...goalDraft,
        title: goalDraft.title.trim(),
        targetDate: goalDraft.targetDate || null,
        notebookId: goalDraft.notebookId
          ? Number(goalDraft.notebookId)
          : null,
      });
      setGoalDraft(EMPTY_GOAL);
      setErrorMessage("");
      refreshPlannerData();
    } catch (error) {
      console.error("Could not save goal.", error);
      setErrorMessage("Could not save that goal. Check your browser storage and try again.");
    }
  };

  const handleToggleGoal = (goal) => {
    try {
      updateGoal(goal.id, { completed: !goal.completed });
      refreshPlannerData();
    } catch (error) {
      console.error("Could not update goal.", error);
      setErrorMessage("Could not update that goal. Please try again.");
    }
  };

  const handleDeleteGoal = (id) => {
    try {
      deleteGoal(id);
      refreshPlannerData();
    } catch (error) {
      console.error("Could not delete goal.", error);
      setErrorMessage("Could not delete that goal. Please try again.");
    }
  };

  const openJournalForDate = () => {
    navigate(
      `/notes/create?category=daily&journalDate=${selectedDate}&from=planner`,
    );
  };

  const openNote = (id) => navigate(`/notes/${id}`);

  return (
    <AppShell>
      <main className="main planner-main">
        <Header showNewNote={false} />
        <PaperAlert
          variant="danger"
          message={errorMessage}
          onDismiss={() => setErrorMessage("")}
        />

        <section className="planner-page">
          <header className="planner-heading">
            <div>
              <span className="small-label">A LITTLE ROOM TO PLAN</span>
              <h1>Your planner</h1>
              <p>Make a gentle plan, then leave room for life to happen.</p>
            </div>
            <button
              type="button"
              className="planner-today-button"
              onClick={() => changeDate(today)}
            >
              Today
            </button>
          </header>

          <div className="planner-layout">
            <section className="planner-calendar-card" aria-label="Planner calendar">
              <div className="planner-calendar-toolbar">
                <div className="planner-view-tabs" role="group" aria-label="Planner view">
                  {["day", "week", "month"].map((nextView) => (
                    <button
                      key={nextView}
                      type="button"
                      className={view === nextView ? "active" : ""}
                      aria-pressed={view === nextView}
                      onClick={() => setView(nextView)}
                    >
                      {nextView.charAt(0).toUpperCase() + nextView.slice(1)}
                    </button>
                  ))}
                </div>
                <div className="planner-date-navigation">
                  <button
                    type="button"
                    aria-label="Previous period"
                    onClick={() => shiftDate(-1)}
                  >
                    ‹
                  </button>
                  <strong>{periodLabel}</strong>
                  <button
                    type="button"
                    aria-label="Next period"
                    onClick={() => shiftDate(1)}
                  >
                    ›
                  </button>
                </div>
              </div>

              {view === "month" && (
                <div className="planner-month-view">
                  <div className="planner-weekday-labels" aria-hidden="true">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                      (day) => <span key={day}>{day}</span>,
                    )}
                  </div>
                  <div className="planner-month-grid">
                    {monthCells.map(({ dateKey, inMonth }) => {
                      const planCount = items.filter(
                        (item) => item.date === dateKey,
                      ).length;
                      const journalCount = notes.filter(
                        (note) => getJournalDateForNote(note) === dateKey,
                      ).length;
                      const cellLabel = formatDateKey(dateKey, {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      });
                      return (
                        <button
                          key={dateKey}
                          type="button"
                          className={[
                            "planner-month-day",
                            inMonth ? "" : "outside-month",
                            dateKey === selectedDate ? "selected" : "",
                            dateKey === today ? "today" : "",
                          ].filter(Boolean).join(" ")}
                          aria-label={`${cellLabel}, ${planCount} planned items, ${journalCount} journal entries`}
                          aria-pressed={dateKey === selectedDate}
                          onClick={() => changeDate(dateKey)}
                        >
                          <span>{Number(dateKey.slice(-2))}</span>
                          {(planCount > 0 || journalCount > 0) && (
                            <span className="planner-day-markers" aria-hidden="true">
                              {planCount > 0 && <i className="has-plan" />}
                              {journalCount > 0 && <i className="has-journal" />}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {view === "week" && (
                <div className="planner-week-view">
                  {weekDates.map((dateKey) => {
                    const dayItems = items.filter((item) => item.date === dateKey);
                    const dayNotes = notes.filter(
                      (note) => getJournalDateForNote(note) === dateKey,
                    );
                    return (
                      <button
                        key={dateKey}
                        type="button"
                        className={`planner-week-day ${dateKey === selectedDate ? "selected" : ""} ${dateKey === today ? "today" : ""}`}
                        aria-pressed={dateKey === selectedDate}
                        onClick={() => changeDate(dateKey)}
                      >
                        <span className="planner-week-day-name">
                          {formatDateKey(dateKey, { weekday: "short" })}
                        </span>
                        <strong>{Number(dateKey.slice(-2))}</strong>
                        <span className="planner-week-day-count">
                          {dayItems.length + dayNotes.length} planned
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {view === "day" && (
                <div className="planner-day-view">
                  <div className="planner-day-heading">
                    <span className="planner-date-stamp">
                      {formatDateKey(selectedDate, { day: "2-digit" })}
                    </span>
                    <div>
                      <h2>{formatDateKey(selectedDate, { weekday: "long" })}</h2>
                      <p>
                        {selectedItems.length} planned item
                        {selectedItems.length === 1 ? "" : "s"} ·{" "}
                        {journalEntries.length} journal entr
                        {journalEntries.length === 1 ? "y" : "ies"}
                      </p>
                    </div>
                  </div>
                  <PlannerEntryList
                    items={selectedItems}
                    notes={notes}
                    onToggle={handleToggleEntry}
                    onDelete={handleDeleteEntry}
                    onOpenNote={openNote}
                  />
                </div>
              )}
            </section>

            <aside className="planner-side-column">
              <section className="planner-journal-card">
                <span className="small-label">YOUR JOURNAL</span>
                <h2>{formatDateKey(selectedDate, { month: "long", day: "numeric" })}</h2>
                {journalEntries.length > 0 ? (
                  <ul className="planner-journal-list">
                    {journalEntries.map((note) => (
                      <li key={note.id}>
                        <button type="button" onClick={() => openNote(note.id)}>
                          <strong>{note.title || "Untitled entry"}</strong>
                          <span>{note.category}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No journal entry is linked to this date yet.</p>
                )}
                <button
                  type="button"
                  className="planner-journal-button"
                  onClick={openJournalForDate}
                >
                  + Write for this day
                </button>
              </section>

              <section className="planner-add-card">
                <span className="small-label">A SMALL PLAN</span>
                <h2>Add to this day</h2>
                <form onSubmit={handleCreateEntry}>
                  <label>
                    <span>What would you like to do?</span>
                    <input
                      type="text"
                      maxLength={120}
                      value={entryDraft.title}
                      onChange={(event) =>
                        setEntryDraft((current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                      placeholder="A little walk, call Mum..."
                    />
                  </label>
                  <div className="planner-form-row">
                    <label>
                      <span>Type</span>
                      <select
                        value={entryDraft.kind}
                        onChange={(event) =>
                          setEntryDraft((current) => ({
                            ...current,
                            kind: event.target.value,
                          }))
                        }
                      >
                        <option value="task">Task</option>
                        <option value="event">Moment</option>
                      </select>
                    </label>
                    <label>
                      <span>Time, optional</span>
                      <input
                        type="time"
                        value={entryDraft.time}
                        onChange={(event) =>
                          setEntryDraft((current) => ({
                            ...current,
                            time: event.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                  <label>
                    <span>Details, optional</span>
                    <textarea
                      rows={2}
                      maxLength={2000}
                      value={entryDraft.description}
                      onChange={(event) =>
                        setEntryDraft((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      placeholder="Add a note to future you..."
                    />
                  </label>
                  <label>
                    <span>Notebook, optional</span>
                    <select
                      value={entryDraft.notebookId}
                      onChange={(event) =>
                        setEntryDraft((current) => ({
                          ...current,
                          notebookId: event.target.value,
                        }))
                      }
                    >
                      <option value="">No notebook</option>
                      {notebooks.map((notebook) => (
                        <option key={notebook.id} value={notebook.id}>
                          {notebook.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Link a journal entry, optional</span>
                    <select
                      value={entryDraft.noteId}
                      onChange={(event) =>
                        setEntryDraft((current) => ({
                          ...current,
                          noteId: event.target.value,
                        }))
                      }
                    >
                      <option value="">No linked entry</option>
                      {notes.map((note) => (
                        <option key={note.id} value={note.id}>
                          {note.title || "Untitled entry"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="submit" className="planner-submit-button">
                    Add to the plan
                  </button>
                </form>
              </section>
            </aside>
          </div>

          <section className="planner-goals">
            <div className="planner-goals-heading">
              <div>
                <span className="small-label">GROWING AT YOUR OWN PACE</span>
                <h2>Personal goals</h2>
              </div>
              <span className="planner-goal-count">
                {goals.filter((goal) => goal.completed).length} of {goals.length} complete
              </span>
            </div>
            <div className="planner-goals-layout">
              <form className="planner-goal-form" onSubmit={handleCreateGoal}>
                <label>
                  <span>A goal to grow toward</span>
                  <input
                    type="text"
                    maxLength={120}
                    value={goalDraft.title}
                    onChange={(event) =>
                      setGoalDraft((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                    placeholder="Read more, learn to sketch..."
                  />
                </label>
                <label>
                  <span>Why it matters, optional</span>
                  <textarea
                    rows={2}
                    maxLength={2000}
                    value={goalDraft.description}
                    onChange={(event) =>
                      setGoalDraft((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    placeholder="A few words to remember your reason."
                  />
                </label>
                <div className="planner-form-row">
                  <label>
                    <span>Target date, optional</span>
                    <input
                      type="date"
                      value={goalDraft.targetDate}
                      onChange={(event) =>
                        setGoalDraft((current) => ({
                          ...current,
                          targetDate: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Notebook, optional</span>
                    <select
                      value={goalDraft.notebookId}
                      onChange={(event) =>
                        setGoalDraft((current) => ({
                          ...current,
                          notebookId: event.target.value,
                        }))
                      }
                    >
                      <option value="">No notebook</option>
                      {notebooks.map((notebook) => (
                        <option key={notebook.id} value={notebook.id}>
                          {notebook.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <button type="submit" className="planner-submit-button">
                  Add a goal
                </button>
              </form>

              <div className="planner-goal-list">
                {goals.length === 0 ? (
                  <div className="planner-empty planner-empty-goals">
                    <span aria-hidden="true">🌱</span>
                    <p>Small, meaningful goals can live here. No rush.</p>
                  </div>
                ) : (
                  goals.map((goal) => (
                    <article
                      key={goal.id}
                      className={`planner-goal ${goal.completed ? "is-complete" : ""}`}
                    >
                      <label>
                        <input
                          type="checkbox"
                          checked={goal.completed}
                          aria-label={
                            goal.completed
                              ? `Mark ${goal.title} incomplete`
                              : `Mark ${goal.title} complete`
                          }
                          onChange={() => handleToggleGoal(goal)}
                        />
                        <span>
                          <strong>{goal.title}</strong>
                          {goal.description && <small>{goal.description}</small>}
                        </span>
                      </label>
                      <div className="planner-goal-meta">
                        {goal.targetDate && (
                          <span>
                            By{" "}
                            {formatDateKey(goal.targetDate, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        )}
                        {goal.notebookId && (
                          <span>
                            {notebooks.find(
                              (notebook) => notebook.id === goal.notebookId,
                            )?.name || "Notebook"}
                          </span>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete goal: ${goal.title}`}
                          onClick={() => handleDeleteGoal(goal.id)}
                        >
                          ×
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          </section>
        </section>
      </main>
    </AppShell>
  );
}

export default Planner;
