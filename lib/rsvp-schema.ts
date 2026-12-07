import { z } from "zod";
import { isValidPhone } from "./phone";

export const rsvpSchema = z
  .object({
    slug: z.string().min(1).max(120),
    name: z.string().trim().min(1).max(120),
    phone: z
      .string()
      .trim()
      .max(24)
      .refine((v) => v === "" || isValidPhone(v), "Invalid phone")
      .default(""),
    attending: z.boolean(),
    events: z.array(z.string().min(1).max(60)).max(20).default([]),
    // The form no longer asks for a party size; kept (default 1) so older saved replies still read.
    guests: z.number().int().min(1).max(10).default(1),
    message: z.string().trim().max(1000).default(""),
    lang: z.enum(["en", "ur"]).default("en"),
  })
  .refine((v) => !v.attending || v.events.length > 0, {
    message: "Choose at least one event",
    path: ["events"],
  });

export type RsvpInput = z.input<typeof rsvpSchema>;
export type Rsvp = z.output<typeof rsvpSchema>;
