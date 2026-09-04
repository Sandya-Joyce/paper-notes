import { useNavigate } from "react-router-dom";

function Header() {
  const navigate = useNavigate();

  return (
    <header className="topbar">

      <div>

        <span className="eyebrow">
          Wednesday, August 12
        </span>

        <h2>
          Good morning! ☀️
        </h2>

        <p>
          What's on your mind today?
        </p>

      </div>

      <div className="header-actions">

        <button className="search-btn">
          🔍
          <span>Search notes...</span>
          <kbd>Ctrl K</kbd>
        </button>

        <button className="icon-btn">
          🔔
        </button>

        <button
          className="top-new"
          onClick={() => navigate("/notes/create")}
        >
          ＋ New Note
        </button>

      </div>

    </header>
  );
}

export default Header;