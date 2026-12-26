import { Outlet } from "react-router";
import { useConnectionStatus } from "./hooks/common/useConnectionStatus";
import Navbar from "./components/layout/Navbar";
import classes from "./App.module.css";

/**
 * The app shell: the navbar, and the screen the URL asks for in its place (`<Outlet />`).
 * Which screen that is, is decided by the route table in router.tsx.
 */
export default function App() {
  useConnectionStatus();

  return (
    <div className={classes.app}>
      <Navbar />
      <Outlet />
    </div>
  );
}
