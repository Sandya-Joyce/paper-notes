import { createContext } from "react";

const MobileSidebarContext = createContext({
  isMobileSidebarOpen: false,
  toggleMobileSidebar: () => {},
});

export default MobileSidebarContext;
