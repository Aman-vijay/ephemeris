import { describe, expect, it } from "vitest";
import {
  BIRTH_MESSAGES,
  MAX_YEAR,
  MIN_YEAR,
  birthFromFormData,
  bodyPositionSchema,
  parseBirth,
} from "./schemas";
import { skyAt } from "./astro/sky";

const fail = (input: unknown) => {
  const r = parseBirth(input);
  if (r.ok) throw new Error("expected failure");
  return r.message;
};

describe("parseBirth", () => {
  it("accepts a date with a time", () => {
    const r = parseBirth({ date: "1990-06-15", time: "08:30" });
    expect(r).toMatchObject({ ok: true, data: { timeKnown: true } });
    if (r.ok) expect(r.data.date.toISOString()).toBe("1990-06-15T08:30:00.000Z");
  });

  it("treats a blank or missing time as unknown and uses noon", () => {
    for (const time of ["", undefined]) {
      const r = parseBirth({ date: "1990-06-15", time });
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.data.timeKnown).toBe(false);
        expect(r.data.date.getHours()).toBe(12);
      }
    }
  });

  it("returns a real Date, never an Invalid Date", () => {
    const r = parseBirth({ date: "2000-02-29", time: "23:59" });
    expect(r.ok && Number.isNaN(r.data.date.getTime())).toBe(false);
  });

  it.each([undefined, null, "", 42, {}])("asks for a date when it is %j", (date) => {
    expect(fail({ date })).toBe(BIRTH_MESSAGES.dateMissing);
  });

  it.each(["15/06/1990", "1990-6-15", "not a date", "1990-13-01", "2023-02-29", "2024-02-30"])(
    "rejects the malformed or impossible date %s",
    (date) => {
      expect(fail({ date })).toBe(BIRTH_MESSAGES.dateRange);
    },
  );

  it("enforces the supported year range, inclusive", () => {
    expect(parseBirth({ date: `${MIN_YEAR}-01-01` }).ok).toBe(true);
    expect(parseBirth({ date: `${MAX_YEAR}-12-31` }).ok).toBe(true);
    expect(fail({ date: `${MIN_YEAR - 1}-12-31` })).toBe(BIRTH_MESSAGES.dateRange);
    expect(fail({ date: `${MAX_YEAR + 1}-01-01` })).toBe(BIRTH_MESSAGES.dateRange);
  });

  it.each(["24:00", "12:60", "8:30", "12:5", "noon", "12:30:15", " 12:30"])(
    "rejects the time %j",
    (time) => {
      expect(fail({ date: "1990-06-15", time })).toBe(BIRTH_MESSAGES.time);
    },
  );

  it("accepts the edges of a day", () => {
    expect(parseBirth({ date: "1990-06-15", time: "00:00" }).ok).toBe(true);
    expect(parseBirth({ date: "1990-06-15", time: "23:59" }).ok).toBe(true);
  });

  it("rejects non-object input", () => {
    for (const input of [null, undefined, "1990-06-15", 5]) {
      expect(parseBirth(input).ok).toBe(false);
    }
  });

  it("ignores unknown keys", () => {
    expect(parseBirth({ date: "1990-06-15", extra: "x" }).ok).toBe(true);
  });
});

describe("birthFromFormData", () => {
  const form = (fields: Record<string, string | Blob>) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) fd.set(k, v);
    return fd;
  };

  it("reads the hero form's field names", () => {
    const r = birthFromFormData(form({ "birth-date": "1985-11-02", "birth-time": "22:15" }));
    expect(r.ok && r.data.timeKnown).toBe(true);
  });

  it("works when the time field is absent", () => {
    expect(birthFromFormData(form({ "birth-date": "1985-11-02" })).ok).toBe(true);
  });

  it("fails when the date is absent", () => {
    expect(birthFromFormData(form({}))).toEqual({ ok: false, message: BIRTH_MESSAGES.dateMissing });
  });

  it("does not trust a file posted in place of a string", () => {
    const r = birthFromFormData(form({ "birth-date": new Blob(["x"]) }));
    expect(r).toEqual({ ok: false, message: BIRTH_MESSAGES.dateMissing });
  });
});

describe("bodyPositionSchema", () => {
  it("accepts every position skyAt computes", () => {
    for (const iso of ["1800-01-01T00:00:00Z", "1990-06-15T08:30:00Z", "2100-12-31T23:59:00Z"]) {
      for (const p of skyAt(new Date(iso))) {
        expect(bodyPositionSchema.safeParse(p).success).toBe(true);
      }
    }
  });

  it("rejects out-of-range longitudes and sign indexes", () => {
    const ok = skyAt(new Date("2000-01-01T12:00:00Z"))[0];
    expect(bodyPositionSchema.safeParse({ ...ok, lon: 360 }).success).toBe(false);
    expect(bodyPositionSchema.safeParse({ ...ok, lon: Number.NaN }).success).toBe(false);
    expect(bodyPositionSchema.safeParse({ ...ok, signIndex: 12 }).success).toBe(false);
  });
});
