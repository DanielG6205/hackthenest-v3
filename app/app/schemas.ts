import { z } from "zod";

const text = z.string().trim().min(1, "*").max(191);
const common = z.object({
  firstName: text,
  lastName: text,
  phone: text.regex(/^\d{10}$/, "* please check formatting"),
  diet: text,
  shirt: text,
});

export const hackerSchema = (year: number) =>
  common.extend({
    age: z.number().int().min(13).max(18),
    yog: z
      .number()
      .int()
      .min(year)
      .max(year + 3),
    school: text,
    country: text,
    experience: z.number().int().min(0).max(4),
    outreach: text,
    conduct: z.literal(true),
    privacy: z.literal(true),
  });

export const volunteerSchema = common.extend({
  affiliation: text,
  role: z.enum(["volunteer", "mentor", "judge", "sponsor"]),
});

// Drafts can include partial phone numbers, blank fields and unchecked consent.
const draftText = z.string().max(191).nullish();
const draftSchema = z.object({
  firstName: draftText,
  lastName: draftText,
  phone: draftText,
  diet: draftText,
  shirt: draftText,
});
export const hackerDraft = draftSchema.extend({
  age: z.number().int().min(13).max(18).nullish(),
  yog: z.number().int().min(1900).max(9999).nullish(),
  experience: z.number().int().min(0).max(4).nullish(),
  school: draftText,
  country: draftText,
  outreach: draftText,
  conduct: z.boolean().nullish(),
  privacy: z.boolean().nullish(),
});
export const volunteerDraft = draftSchema.extend({
  affiliation: draftText,
  role: draftText,
});
