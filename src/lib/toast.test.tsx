import { notifications, notificationsStore } from "@mantine/notifications";
import { beforeEach, describe, expect, it } from "vitest";
import { toast } from "./toast";

const shown = () => {
  const { notifications: visible, queue } = notificationsStore.getState();
  return [...visible, ...queue];
};

describe("toast", () => {
  beforeEach(() => notifications.clean());

  it("shows the message", () => {
    toast.success("הקישור הועתק");
    expect(shown().map((item) => item.message)).toEqual(["הקישור הועתק"]);
  });

  it("never shows the same text twice at the same time", () => {
    toast.info("אין חיבור לאינטרנט");
    toast.error("אין חיבור לאינטרנט");
    expect(shown()).toHaveLength(1);
  });

  it("shows different texts together", () => {
    toast.info("a");
    toast.info("b");
    expect(shown()).toHaveLength(2);
  });

  it("keeps errors on screen longer than success and info messages", () => {
    toast.success("ok");
    toast.error("failed");
    const durations = Object.fromEntries(shown().map((item) => [item.message as string, item.autoClose]));
    expect(durations.failed).toBeGreaterThan(durations.ok as number);
  });

  it("a tap on the toast dismisses it", () => {
    toast.info("tap me");
    shown()[0].onClick?.({} as never);
    expect(shown()).toHaveLength(0);
  });
});
