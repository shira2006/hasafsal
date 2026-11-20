import { useState, type FormEvent } from "react";
import { Button, Container, Group, Paper, Text, Textarea, Title } from "@mantine/core";
import { sendSuggestion } from "../../lib/suggestions";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { useAsyncAction } from "../../hooks/common/useAsyncAction";
import { useShare } from "../../hooks/share/useShare";
import { toast } from "../../lib/toast";
import SubmitButton from "../../components/common/SubmitButton";
import { ShareIcon } from "../../components/common/icons";
import classes from "./AboutPage.module.css";

const MAX_SUGGESTION_LENGTH = 1000;
const MIN_SUGGESTION_LENGTH = 3;

/** The suggestions form. Suggestions go to the `suggestions` table (readable only in Supabase Studio). */
function SuggestionForm() {
  const [suggestion, setSuggestion] = useState("");
  const isValid = suggestion.trim().length >= MIN_SUGGESTION_LENGTH;

  const { run: send, isRunning: isSending } = useAsyncAction(async () => {
    try {
      await sendSuggestion(suggestion);
      setSuggestion("");
      toast.success(MESSAGES.suggestionThanks);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.suggestionFailed));
    }
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isValid || isSending) return;
    send();
  }

  return (
    <Paper component="form" withBorder radius="xl" className={classes.card} bg="butter" onSubmit={submit}>
      <Title order={2} className={classes.cardTitle}>יש לכם רעיון?</Title>
      <Text c="dimmed" fz="sm">ספרו לנו מה היה עוזר לכם, מה חסר, או מה לשפר. אנחנו קוראים הכול.</Text>
      <Textarea
        autosize={false}
        rows={4}
        resize="vertical"
        radius="md"
        maxLength={MAX_SUGGESTION_LENGTH}
        value={suggestion}
        onChange={(event) => setSuggestion(event.currentTarget.value)}
        placeholder="כתבו כאן..."
        aria-label="ההצעה שלכם"
      />
      <Group>
        <SubmitButton type="submit" label="שליחה" busyLabel="שולחים..." isSubmitting={isSending} disabled={!isValid} />
      </Group>
    </Paper>
  );
}

/** "עוד על הספסל" (#/about): the short story, a share card, and the suggestions form. */
export default function AboutPage() {
  const { share } = useShare();

  return (
    <article className={classes.page}>
      <Container size={640} px={20} className={classes.inner}>
        <Title order={1} className={classes.title}>עוד על הספסל</Title>

        <Text className={classes.paragraph}>
          הכול התחיל מספסל אחד, ממש מתחת לבית שלי. אני תמיד מניחה עליו דברים והוא תמיד מחזיר בחזרה.
        </Text>
        <Text className={classes.paragraph}>
          אני באמת מאמינה שהכול כבר נמצא בעולם, ושקיימות אמיתית מתחילה ממש ברחוב שלנו. פשוט צריך למצוא את
          הספסל הנכון, לחבר בין שכנים בלי כסף ובלי סיבוכים, ולתת לדברים טובים בית חדש במקום שיסיימו בפח.
        </Text>
        <Text className={classes.closing}>
          יש אצלכם משהו שעדיין שימושי? פרסמו אותו בספסל, ותנו למי שצריך למצוא אותו.
        </Text>

        <Paper component="section" withBorder radius="xl" className={classes.card} bg="sky">
          <Title order={2} className={classes.cardTitle}>ספרו לשכנים</Title>
          <Text>
            ככל שיותר אנשים מכירים את הספסל, יותר דברים טובים מוצאים בית. שלחו את הקישור לחברים, לקבוצה של הבניין או של
            השכונה.
          </Text>
          <Group>
            <Button
              color="paper"
              leftSection={<ShareIcon />}
              onClick={() => share(`${location.origin}/`, MESSAGES.shareTextSite)}
            >
              שיתוף הספסל
            </Button>
          </Group>
        </Paper>

        <SuggestionForm />

        <Text className={classes.credit}>הלוגו כתוב באותיות "דנה יד", עיצוב: אאא בית לטיפוגרפיה עברית.</Text>
      </Container>
    </article>
  );
}
