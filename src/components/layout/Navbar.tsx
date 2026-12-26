import { Link, useMatch } from "react-router";
import { useUrlMapView } from "../../hooks/routing/useUrlMapView";
import { searchWithMapView } from "../../lib/mapUrl";
import { ROUTES } from "../../lib/routes";
import Logo from "../common/Logo";
import classes from "./Navbar.module.css";

/** Top bar: the logo (always leads to the board) and the link to the About page, or back from it. */
export default function Navbar() {
  const isAboutOpen = useMatch(ROUTES.about) !== null;
  // The view travels with us (`?at=`), so coming back from About shows the same place: nothing is stored
  const search = searchWithMapView("", useUrlMapView().text);

  return (
    <header className={classes.navbar}>
      <Link className={classes.logoLink} to={ROUTES.map} aria-label="הספסל, ללוח המודעות">
        <Logo />
      </Link>
      <nav aria-label="ניווט ראשי">
        <Link className={classes.link} to={{ pathname: isAboutOpen ? ROUTES.map : ROUTES.about, search }}>
          {isAboutOpen ? "חזרה ללוח" : "עוד על הספסל"}
        </Link>
      </nav>
    </header>
  );
}
