import { useCallback, useEffect, useState } from "react";
import NoteSearch from "./NoteSearch";

function SearchButton() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <>
      <button
        type="button"
        className="search-btn"
        onClick={() => setIsSearchOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isSearchOpen}
      >
        🔍
        <span>Search notes...</span>
        <kbd>Ctrl K</kbd>
      </button>
      <NoteSearch isOpen={isSearchOpen} onClose={closeSearch} />
    </>
  );
}

export default SearchButton;
