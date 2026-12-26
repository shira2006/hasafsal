import { useMutation } from "@tanstack/react-query";
import { sendSuggestion } from "../../api/suggestions";
import { friendlyError } from "../../lib/errors";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";

/** Send an improvement suggestion from the About page. `onSent` runs once it is saved (clear the form). */
export function useSendSuggestion({ onSent }: { onSent: () => void }) {
  return useMutation({
    mutationFn: (message: string) => sendSuggestion(message),
    onSuccess: () => {
      onSent();
      toast.success(MESSAGES.suggestionThanks);
    },
    onError: (error) => toast.error(friendlyError(error, MESSAGES.suggestionFailed)),
  });
}
