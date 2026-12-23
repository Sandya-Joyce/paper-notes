import { useCallback, useState } from "react";
import Sidebar from "./Sidebar";
import MobileSidebarContext from "./MobileSidebarContext";

function AppShell({ children, showNewNote = false }) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const toggleMobileSidebar = useCallback(
    () => setIsMobileSidebarOpen((open) => !open),
    [],
  );
  const closeMobileSidebar = useCallback(
    () => setIsMobileSidebarOpen(false),
    [],
  );

  return (
    <MobileSidebarContext.Provider
      value={{ isMobileSidebarOpen, toggleMobileSidebar }}
    >
      <div className="paper-app">
        <Sidebar
          showNewNote={showNewNote}
          mobileOpen={isMobileSidebarOpen}
          onNavigate={closeMobileSidebar}
        />
        {children}
        {isMobileSidebarOpen && (
          <button
            type="button"
            className="mobile-nav-backdrop"
            aria-label="Close navigation"
            onClick={closeMobileSidebar}
          />
        )}
      </div>
    </MobileSidebarContext.Provider>
  );
}

export default AppShell;
