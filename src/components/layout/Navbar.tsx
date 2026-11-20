import { Button, Group } from "@mantine/core";
import logo from "../../assets/logo.svg";
import { type AppView, useHashView } from "../../hooks/useHashView";
import classes from "./Navbar.module.css";

const TABS: { view: AppView; href: string; label: string }[] = [
  { view: "map", href: "#/", label: "תצוגת מפה" },
  { view: "about", href: "#/about", label: "עוד על הספסל" },
];

/** Top bar: logo and the two tabs. The current tab is filled; navigation is by hash. */
export default function Navbar() {
  const currentView = useHashView();

  return (
    <Group component="header" className={classes.navbar} wrap="nowrap" justify="space-between">
      <a className={classes.logoLink} href="#/" aria-label="הספסל, למפה">
        <img className={classes.logo} src={logo} alt="הספסל" />
      </a>
      <Group component="nav" gap={4} wrap="nowrap" aria-label="ניווט ראשי">
        {TABS.map((tab) => {
          const isCurrent = currentView === tab.view;
          return (
            <Button
              key={tab.view}
              component="a"
              href={tab.href}
              variant={isCurrent ? "filled" : "outline"}
              color={isCurrent ? "peach" : "ink"}
              radius="sm"
              className={classes.tab}
              aria-current={isCurrent ? "page" : undefined}
            >
              {tab.label}
            </Button>
          );
        })}
      </Group>
    </Group>
  );
}
