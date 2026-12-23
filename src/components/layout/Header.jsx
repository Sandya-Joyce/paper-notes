import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileSidebarContext from "./MobileSidebarContext";
import { getTimeOfDay } from "../../data/timeUtils";
import SearchButton from "./SearchButton";

function Header({
  showNewNote = true,
  showWelcome = true,
  showSearch = true,
  showNotifications = true,
  compact = false,
}) {
  const navigate = useNavigate();
  const { isMobileSidebarOpen, toggleMobileSidebar } =
    useContext(MobileSidebarContext);
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const hour = currentTime.getHours();
  const greeting = getTimeOfDay(currentTime);
  const greetingIcon = hour >= 18 || hour < 5 ? "🌙" : "☀️";
  const currentDate = currentTime.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const currentClockTime = currentTime.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  useEffect(() => {
    const intervalId = window.setInterval(
      () => setCurrentTime(new Date()),
      30_000,
    );
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <>
      <header className={`topbar ${compact ? "topbar--compact" : ""}`}>

      <button
        type="button"
        className="mobile-nav-toggle"
        aria-label={isMobileSidebarOpen ? "Close navigation" : "Open navigation"}
        aria-controls="app-sidebar"
        aria-expanded={isMobileSidebarOpen}
        onClick={toggleMobileSidebar}
      >
        ☰
      </button>

      {showWelcome && <div>

        <span className="eyebrow">
          {currentDate} · {currentClockTime}
        </span>

        <h2>
          Good {greeting}! {greetingIcon}
        </h2>

        <p>
          What's on your mind today?
        </p>

      </div>}

      <div className="header-actions">

        {showSearch && <SearchButton />}

        {showNotifications && (
          <button
            type="button"
            className="notification-btn"
            title="Notifications"
            aria-label="Notifications"
          >
            🔔
          </button>
        )}

        {showNewNote && (
          <button
            className="top-new"
            onClick={() => navigate("/notes/create")}
          >
            ＋ New Note
          </button>
        )}

      </div>

      </header>
    </>
  );
}

export default Header;
