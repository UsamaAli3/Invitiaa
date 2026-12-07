/** WhatsApp number format check, shared by the RSVP form and the API schema (kept zod-free for the client bundle). */
export const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

export const isValidPhone = (v: string) => PHONE_RE.test(v) && v.replace(/\D/g, "").length >= 7;
