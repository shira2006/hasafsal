import { Component, type ReactNode } from "react";
import { Button, Image, Stack, Text, Title } from "@mantine/core";
import benchDrawing from "../../assets/bench-generic.svg";

/** The friendly "something went wrong" screen, with a reload button. */
export function CrashScreen() {
  return (
    <Stack component="main" role="alert" mih="100%" align="center" justify="center" gap={10} p={24} ta="center">
      <Image src={benchDrawing} alt="" h={96} w="auto" />
      <Title order={1} fz={28}>אופס, משהו השתבש</Title>
      <Text fz="lg" c="dimmed" maw={360}>
        קרתה לנו תקלה. אפשר לנסות לרענן את הדף, ואם זה חוזר, ספרו לנו דרך "עוד על הספסל".
      </Text>
      <Button mt={8} onClick={() => location.reload()}>רענון הדף</Button>
    </Stack>
  );
}

interface State {
  hasCrashed: boolean;
}

/**
 * Catches unexpected rendering errors outside the router and shows the crash screen instead of a blank page.
 * (Errors inside a route are caught by the router's `errorElement`, which shows the same screen.)
 * Error boundaries must still be class components in React.
 */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasCrashed: false };

  static getDerivedStateFromError(): State {
    return { hasCrashed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    return this.state.hasCrashed ? <CrashScreen /> : this.props.children;
  }
}
