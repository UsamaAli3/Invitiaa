import type { InvitationData } from "@/lib/types";

/**
 * Usama & Muntaha, all events: /invite/usama-muntaha-440766
 *
 * TODO before sharing: the hosts' names were not given yet.
 * Walima venue: Hajra Palace (Pakistan), so countdownTarget uses +05:00.
 */
// Walima venue
const VENUE = { en: "Hajra Palace", ur: "ہاجرہ پیلس" };
const MAP_URL = "https://maps.app.goo.gl/2urKrtcrUZPa14vk6";
const BARAT_VENUE = {
  en: "Qasar e Ali Marquee and Marriage Hall",
  ur: "قصرِ علی مارکی اینڈ میرج ہال",
};
const BARAT_MAP_URL =
  "https://www.google.com/maps/dir/31.1468479,72.6827184/Qasar+e+Ali+marquee+and+marriage+hall+Event+281+jb+83+puli,+Ada+83+puli,+Chak+281+JB+Dawakhary,+36200,+Pakistan/@31.2607963,72.7539238,21z/data=!4m10!4m9!1m1!4e1!1m5!1m1!1s0x392255ce5b383e63:0x7fbbb708831cdc7b!2m2!1d72.7540082!2d31.260776!3e0?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D";

export const usamaMuntha: InvitationData = {
  slug: "usama-muntaha-440766",
  monogram: "U&M",
  bride: { en: "Muntaha", ur: "منتہیٰ" },
  groom: { en: "Usama", ur: "اسامہ" },
  groomFirst: true,
  adminLabel: "All events",
  hostsLine: {
    en: "Together with their families, request the pleasure of your company at their wedding celebrations",
    ur: "اپنے اہلِ خانہ کے ہمراہ اپنی شادی کی پُرمسرت تقریبات میں آپ کی شرکت کے متمنی ہیں",
  },
  inviteText: {
    en: "With hearts full of joy and the blessings of Allah, we invite you to celebrate the beginning of our forever. Your presence will make our celebrations complete.",
    ur: "اللہ تعالیٰ کی رحمتوں اور دلوں کی خوشیوں کے ساتھ ہم آپ کو اپنی نئی زندگی کے آغاز کی خوشی میں شریک ہونے کی دعوت دیتے ہیں۔ آپ کی موجودگی ہماری خوشیوں کو مکمل کر دے گی۔",
  },
  mainDateLabel: { en: "08 · 01 · 2027", ur: "۸ جنوری ۲۰۲۷" },
  countdownTarget: "2027-01-08T13:00:00+05:00",
  countdownLabel: { en: "Counting down to the Barat", ur: "بارات میں باقی وقت" },
  rsvpDeadline: {
    en: "Kindly respond by 1 January 2027",
    ur: "براہِ کرم یکم جنوری ۲۰۲۷ تک جواب دیں",
  },
  events: [
    {
      id: "mehndi",
      name: { en: "Mehndi", ur: "مہندی" },
      dateLabel: { en: "Thursday, 7 January 2027", ur: "جمعرات، ۷ جنوری ۲۰۲۷" },
      timeLabel: { en: "7:30 PM", ur: "شام ۷:۳۰" },
      mapQuery: "",
      note: { en: "Dress code: shades of yellow & green", ur: "لباس: پیلے اور سبز رنگ" },
    },
    {
      id: "barat",
      name: { en: "Barat", ur: "بارات" },
      dateLabel: { en: "Friday, 8 January 2027", ur: "جمعہ، ۸ جنوری ۲۰۲۷" },
      timeLabel: { en: "1:00 PM", ur: "دوپہر ۱:۰۰" },
      venue: BARAT_VENUE,
      mapQuery: "Qasar e Ali Marquee and Marriage Hall",
      mapUrl: BARAT_MAP_URL,
    },
    {
      id: "walima",
      name: { en: "Walima", ur: "ولیمہ" },
      dateLabel: { en: "Saturday, 9 January 2027", ur: "ہفتہ، ۹ جنوری ۲۰۲۷" },
      timeLabel: { en: "7:30 PM", ur: "شام ۷:۳۰" },
      venue: VENUE,
      note: { en: "Dinner to follow", ur: "بعد ازاں عشائیہ" },
      mapQuery: "Hajra Palace",
      mapUrl: MAP_URL,
    },
  ],
  family: {
    en: "With love, the families of Usama & Muntaha",
    ur: "منجانب: اسامہ اور منتہیٰ کے اہلِ خانہ",
  },
  defaultLang: "en",
  heroKicker: { en: "We are getting married", ur: "ہم رشتۂ ازدواج میں منسلک ہو رہے ہیں" },
  occasionTitle: { en: "Wedding Invitation", ur: "شادی کا دعوت نامہ" },
};

/**
 * Same invitation for guests invited to the Walima only: /invite/usama-muntaha-walima-915311
 * It copies everything above (names, texts, the Walima's venue and time), so edit the main one.
 * Their RSVPs are listed separately in the dashboard ("Walima only").
 */
const walima = usamaMuntha.events.filter((e) => e.id === "walima");

export const usamaMunthaWalima: InvitationData = {
  ...usamaMuntha,
  slug: "usama-muntaha-walima-915311",
  adminLabel: "Walima only",
  events: walima,
  mainDateLabel: { en: "09 · 01 · 2027", ur: "۹ جنوری ۲۰۲۷" },
  countdownTarget: "2027-01-09T19:30:00+05:00",
  countdownLabel: { en: "Counting down to the Walima", ur: "ولیمہ میں باقی وقت" },
  occasionTitle: { en: "Walima Invitation", ur: "دعوتِ ولیمہ" },
};
