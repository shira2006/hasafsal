import { Button, Group } from "@mantine/core";
import { Link } from "react-router";
import logo from "../../assets/logo.svg";
import { useActiveRoute } from "../../hooks/routing/useActiveRoute";
import { ROUTES } from "../../lib/routes";
import classes from "./Navbar.module.css";

/** Top bar: logo and the two tabs. The current tab is filled. "Map" stays current while a bench or a sheet is open. */
export default function Navbar() {
  const isAboutOpen = useActiveRoute().type === "about";

  const tabs = [
    { to: ROUTES.map, label: "תצוגת מפה", isCurrent: !isAboutOpen },
    { to: ROUTES.about, label: "עוד על הספסל", isCurrent: isAboutOpen },
  ];

  return (
    <Group component="header" className={classes.navbar} wrap="nowrap" justify="space-between">
      <Link className={classes.logoLink} to={ROUTES.map} aria-label="הספסל, למפה">
        <img className={classes.logo} src={logo} alt="הספסל" />
      </Link>
      <Group component="nav" gap={4} wrap="nowrap" aria-label="ניווט ראשי">
        {tabs.map((tab) => (
          <Button
            key={tab.to}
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
