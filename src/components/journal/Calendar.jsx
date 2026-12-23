import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  addMonthsToDateKey,
  formatDateKey,
  getJournalDateForNote,
  getMonthCells,
  getMonthLabel,
  getTodayDateKey,
} from "../../data/plannerUtils";

function Calendar({ plannerItems = [], notes = [] }) {
  const navigate = useNavigate();
  const [monthDate, setMonthDate] = useState(getTodayDateKey);
  const monthCells = getMonthCells(monthDate);
  const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

  const shiftMonth = (amount) => {
    const nextMonth = addMonthsToDateKey(monthDate, amount);
    if (nextMonth) setMonthDate(nextMonth);
  };

  const openPlannerDate = (dateKey) =>
    navigate(`/planner?date=${encodeURIComponent(dateKey)}`);

  return (
    <div className="paper-widget calendar">
      <div className="widget-header">
        <h3>{getMonthLabel(monthDate)}</h3>
        <div>
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
          >
            ›
          </button>
        </div>
      </div>

      <div className="week" aria-hidden="true">
        {weekDays.map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
      </div>

      <div className="days">
        {monthCells.map(({ dateKey, inMonth }) => {
          const hasPlan = plannerItems.some((item) => item.date === dateKey);
          const hasJournal = notes.some(
            (note) => getJournalDateForNote(note) === dateKey,
          );
          const label = formatDateKey(dateKey, {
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
                dateKey === getTodayDateKey() ? "today" : "",
                inMonth ? "" : "outside-month",
              ].filter(Boolean).join(" ")}
              aria-label={`${label}${hasPlan ? ", has planner items" : ""}${hasJournal ? ", has journal entry" : ""}`}
              onClick={() => openPlannerDate(dateKey)}
            >
              <span>{Number(dateKey.slice(-2))}</span>
              {(hasPlan || hasJournal) && (
                <span className="calendar-markers" aria-hidden="true">
                  {hasPlan && <i className="has-plan" />}
                  {hasJournal && <i className="has-journal" />}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Calendar;
