import { z } from "zod";

/**
 * Runtime validation for everything that crosses a trust boundary.
 * Types are inferred from the schemas, so the rules and the types cannot drift.
 */

export const MIN_YEAR = 1800;
export const MAX_YEAR = 2100;

export const BIRTH_MESSAGES = {
  dateMissing: "Choose your birth date to move the sky.",
  dateRange: `Pick a date between ${MIN_YEAR} and ${MAX_YEAR}.`,
  time: "Enter the time as HH:MM, or leave it blank.",
} as const;

/** `YYYY-MM-DD`, a real calendar day (rejects 2024-02-30), within the supported range. */
const birthDate = z
  .string({ error: BIRTH_MESSAGES.dateMissing })
  .min(1, BIRTH_MESSAGES.dateMissing)
  .pipe(z.iso.date({ error: BIRTH_MESSAGES.dateRange }))
  .refine(
    (d) => {
      const year = Number(d.slice(0, 4));
      return year >= MIN_YEAR && year <= MAX_YEAR;
    },
    { error: BIRTH_MESSAGES.dateRange },
  );

/** 24-hour `HH:MM`; an empty string means "time unknown". */
const birthTime = z
  .string({ error: BIRTH_MESSAGES.time })
  .regex(/^(?:([01]\d|2[0-3]):[0-5]\d)?$/, BIRTH_MESSAGES.time)
  .default("");

/** Raw values from the hero form. Unknown keys are ignored. */
export const birthFormSchema = z
  .object({ date: birthDate, time: birthTime })
  .transform(({ date, time }) => ({
    // Local time, to match how the date input and time input are read.
    date: new Date(`${date}T${time || "12:00"}`),
    timeKnown: time !== "",
  }));

export type BirthInput = z.input<typeof birthFormSchema>;
export type Birth = z.output<typeof birthFormSchema>;

export type ParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

/** Parse the hero form values; on failure return the first user-facing message. */
export function parseBirth(input: unknown): ParseResult<Birth> {
  const result = birthFormSchema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, message: result.error.issues[0]?.message ?? BIRTH_MESSAGES.dateRange };
}

/** Read the hero form's fields out of a FormData without trusting their types. */
export function birthFromFormData(data: FormData): ParseResult<Birth> {
  const date = data.get("birth-date");
  const time = data.get("birth-time");
  return parseBirth({
    date: typeof date === "string" ? date : undefined,
    time: typeof time === "string" ? time : undefined,
  });
}

/** Shape of one computed body position; used to guard the engine's output. */
export const bodyPositionSchema = z.object({
  key: z.string(),
  name: z.string(),
  glyph: z.string(),
  lon: z.number().finite().gte(0).lt(360),
  signIndex: z.number().int().min(0).max(11),
  sign: z.string(),
  deg: z.number().int().min(0).max(29),
  retro: z.boolean(),
});
