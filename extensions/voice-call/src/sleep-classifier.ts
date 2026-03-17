/**
 * Sleep / wake intent classifier for voice calls.
 *
 * Uses keyword matching — no LLM call required, so latency is negligible.
 * Returns "wake", "sleep", or "none" based on whether the transcript contains
 * a configured wake-word or sleep-word.
 */

export type SleepClassification = "wake" | "sleep" | "none";

export type SleepClassifierConfig = {
  /** Phrases that wake the bot (case-insensitive substring match) */
  wakeWords?: string[];
  /** Phrases that put the bot to sleep (case-insensitive substring match) */
  sleepWords?: string[];
};

const DEFAULT_WAKE_WORDS = ["jarvis", "hey jarvis", "wake up", "are you there"];
const DEFAULT_SLEEP_WORDS = ["sleep", "go to sleep", "sleep mode", "shhh", "shut up", "be quiet"];

/**
 * Classify whether a transcript triggers a sleep or wake transition.
 *
 * Wake takes priority over sleep (so "jarvis wake up" never silences the bot).
 */
export function classifySleepIntent(
  text: string,
  config?: SleepClassifierConfig,
): SleepClassification {
  const normalized = text.toLowerCase().trim();
  const wakeWords = config?.wakeWords ?? DEFAULT_WAKE_WORDS;
  const sleepWords = config?.sleepWords ?? DEFAULT_SLEEP_WORDS;

  // Wake takes priority
  for (const word of wakeWords) {
    if (normalized.includes(word.toLowerCase())) {
      return "wake";
    }
  }

  for (const word of sleepWords) {
    if (normalized.includes(word.toLowerCase())) {
      return "sleep";
    }
  }

  return "none";
}
