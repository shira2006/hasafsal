import type { ReactNode } from "react";
import { Input, Paper, Text } from "@mantine/core";
import classes from "./CardField.module.css";

/** A titled, outlined white card: the "description" and "location" boxes of the bench and update sheets. */
export function CardField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Input.Wrapper label={label}>
      <Paper withBorder className={classes.card}>
        {children}
      </Paper>
    </Input.Wrapper>
  );
}

/** A street address inside a card. Takes the free space and breaks very long words. */
export function AddressText({ children }: { children: ReactNode }) {
  return (
    <Text className={classes.address} component="div">
      {children}
    </Text>
  );
}
