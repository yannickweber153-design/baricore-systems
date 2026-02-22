import type { de } from "./messages/de";

/** Shape of every translation dictionary — inferred from the German source. */
export type Messages = typeof de;

export type Locale = "de" | "en";
