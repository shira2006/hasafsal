import { Button, Group } from "@mantine/core";
import { Link, useMatch } from "react-router";
import logo from "../../assets/logo.svg";
import { useUrlMapView } from "../../hooks/routing/useUrlMapView";
import { searchWithMapView } from "../../lib/mapUrl";
import { ROUTES } from "../../lib/routes";
import classes from "./Navbar.module.css";

/** Top bar: logo and the two tabs. The current tab is filled. "Map" stays current while a bench or a sheet is open. */
export default function Navbar() {
  const isAboutOpen = useMatch(ROUTES.about) !== null;
  // The map's view travels with us (`?at=`), so coming back from About shows the same place: nothing is stored
  const search = searchWithMapView("", useUrlMapView().text);

  const tabs = [
    { to: { pathname: ROUTES.map, search }, label: "תצוגת מפה", isCurrent: !isAboutOpen },
    { to: { pathname: ROUTES.about, search }, label: "עוד על הספסל", isCurrent: isAboutOpen },
  ];

  return (
    <Group component="header" className={classes.navbar} wrap="nowrap" justify="space-between">
      <Link className={classes.logoLink} to={{ pathname: ROUTES.map, search }} aria-label="הספסל, למפה">
        <img className={classes.logo} src={logo} alt="הספסל" />
      </Link>
      <Group component="nav" gap={4} wrap="nowrap" aria-label="ניווט ראשי">
        {tabs.map((tab) => (
          <Button
            key={tab.to.pathname}
            component={Link}
            to={tab.to}
            variant={tab.isCurrent ? "filled" : "outline"}
            color={tab.isCurrent ? "peach" : "ink"}
            radius="xs"
            className={classes.tab}
            aria-current={tab.isCurrent ? "page" : undefined}
          >
            {tab.label}
          </Button>
        ))}
      </Group>
    </Group>
  );
}
