import type { Lang, Localized } from "./types";

/** Fixed UI text for the invitation templates. Every entry has { en, ur }. */
export const ui = {
  youAreInvited: { en: "You are invited to", ur: "آپ مدعو ہیں" },
  tapSeal: { en: "Tap the seal to open", ur: "کھولنے کے لیے مہر پر ٹیپ کریں" },
  sealAria: { en: "Open the invitation", ur: "دعوت نامہ کھولیں" },
  and: { en: "&", ur: "و" },
  scroll: { en: "Scroll", ur: "نیچے دیکھیں" },
  scrollAria: { en: "Scroll to the countdown", ur: "الٹی گنتی تک جائیں" },
  language: { en: "Language", ur: "زبان" },

  days: { en: "Days", ur: "دن" },
  hours: { en: "Hours", ur: "گھنٹے" },
  minutes: { en: "Minutes", ur: "منٹ" },
  seconds: { en: "Seconds", ur: "سیکنڈ" },
  countdownDone: { en: "The celebration has begun!", ur: "تقریب کا آغاز ہو چکا ہے!" },

  eventsTitle: { en: "The Celebrations", ur: "تقریبات" },
  eventsSubtitle: { en: "Join us for every moment", ur: "ہر لمحے میں ہمارے ساتھ شامل ہوں" },
  viewOnMap: { en: "View on map", ur: "نقشے پر دیکھیں" },
  viewOnMapAria: { en: "Open {venue} in Google Maps", ur: "{venue} گوگل میپس پر کھولیں" },

  rsvpTitle: { en: "RSVP", ur: "شرکت کی تصدیق" },
  fullName: { en: "Full name", ur: "پورا نام" },
  namePlaceholder: { en: "Your name", ur: "آپ کا نام" },
  whatsapp: { en: "WhatsApp number", ur: "واٹس ایپ نمبر" },
  optional: { en: "optional", ur: "اختیاری" },
  attending: { en: "Will you attend?", ur: "کیا آپ تشریف لائیں گے؟" },
  yes: { en: "Joyfully accept", ur: "جی، ضرور" },
  no: { en: "Regretfully decline", ur: "معذرت، ممکن نہیں" },
  whichEvents: { en: "Which celebrations?", ur: "کن تقریبات میں؟" },
  message: { en: "Message for the couple", ur: "دولہا دلہن کے لیے پیغام" },
  messagePlaceholder: { en: "Your wishes…", ur: "آپ کی دعائیں…" },
  submit: { en: "Send my reply", ur: "جواب بھیجیں" },
  sending: { en: "Sending…", ur: "بھیجا جا رہا ہے…" },

  errName: { en: "Please enter your name", ur: "براہِ کرم اپنا نام لکھیں" },
  errPhone: { en: "Please enter a valid WhatsApp number", ur: "براہِ کرم درست واٹس ایپ نمبر لکھیں" },
  errEvents: { en: "Please choose at least one celebration", ur: "کم از کم ایک تقریب منتخب کریں" },
  errSubmit: {
    en: "Something went wrong. Please try again.",
    ur: "کچھ غلط ہو گیا۔ براہِ کرم دوبارہ کوشش کریں۔",
  },
  errAlreadySubmitted: {
    en: "This device has already submitted an RSVP for this invitation.",
    ur: "اس ڈیوائس سے اس دعوت نامے کے لیے جواب پہلے ہی بھیجا جا چکا ہے۔",
  },

  thanksYes: {
    en: "Thank you, {name}! We can’t wait to celebrate with you.",
    ur: "شکریہ {name}! ہمیں آپ کے ساتھ خوشیاں منانے کا بے صبری سے انتظار ہے۔",
  },
  thanksNo: {
    en: "Thank you, {name}. You will be missed, and kept in our prayers.",
    ur: "شکریہ {name}۔ ہمیں آپ کی کمی محسوس ہوگی، آپ ہماری دعاؤں میں رہیں گے۔",
  },
  replySaved: { en: "Your reply has been received", ur: "آپ کا جواب موصول ہو گیا ہے" },
  editReply: { en: "Edit my reply", ur: "اپنا جواب تبدیل کریں" },
  shareWhatsApp: { en: "Share on WhatsApp", ur: "واٹس ایپ پر شیئر کریں" },
  shareMessage: {
    en: "You are invited to celebrate with {couple}!",
    ur: "{couple} کی خوشیوں میں آپ مدعو ہیں!",
  },

  madeWith: { en: "Made with Invitea", ur: "Invitea کے ساتھ تیار کیا گیا" },
  playMusic: { en: "Play music", ur: "موسیقی چلائیں" },
  pauseMusic: { en: "Pause music", ur: "موسیقی بند کریں" },
  defaultOccasion: { en: "Wedding Invitation", ur: "شادی کا دعوت نامہ" },
} satisfies Record<string, Localized>;

export type UiKey = keyof typeof ui;

const URDU_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Converts ASCII digits to Extended Arabic-Indic (Urdu) digits when lang is "ur". */
export function localizeDigits(value: string | number, lang: Lang): string {
  const s = String(value);
  return lang === "ur" ? s.replace(/[0-9]/g, (d) => URDU_DIGITS[Number(d)]) : s;
}

/** Replaces {placeholders} in a string. */
export function fmt(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
}

export const isRtl = (lang: Lang) => lang === "ur";
