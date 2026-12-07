export type Lang = "en" | "ur";
export type Localized = { en: string; ur: string };

export interface InvitationEvent {
  id: string;
  name: Localized;
  dateLabel: Localized;
  timeLabel: Localized;
  venue?: Localized;
  note?: Localized;
  /** Free-text Google Maps search, e.g. "Atlantis The Palm Dubai". Empty hides the map button. */
  mapQuery: string;
  /** Exact Google Maps link (e.g. a maps.app.goo.gl share link). Used instead of mapQuery when set. */
  mapUrl?: string;
}

export interface InvitationData {
  slug: string;
  /** Engraved on the wax seal, e.g. "A&H" */
  monogram: string;
  bride: Localized;
  groom: Localized;
  /** Show the groom's name first ("Usama & Muntaha"). Default: bride first. */
  groomFirst?: boolean;
  /** Short tag that tells invitation links apart in the RSVP dashboard, e.g. "Walima only". Not shown to guests. */
  adminLabel?: string;
  /** "Mr. & Mrs. Tariq Mahmood request the pleasure…" */
  hostsLine: Localized;
  inviteText: Localized;
  /** "20 · 02 · 2027" / "۲۰ فروری ۲۰۲۷" */
  mainDateLabel: Localized;
  /** ISO string with timezone, e.g. "2027-02-20T20:00:00+04:00" */
  countdownTarget: string;
  countdownLabel: Localized;
  rsvpDeadline: Localized;
  events: InvitationEvent[];
  family: Localized;
  defaultLang: Lang;
  /** Optional real photo for the hero. When absent the illustrated scene is used. */
  heroImage?: string;
  /** Optional background music. Only plays after the guest taps the music button. */
  musicUrl?: string;
  /** Small line above the names in the hero, e.g. "We are getting married". Falls back to occasionTitle. */
  heroKicker?: Localized;
  /** Used in the page title / link preview. Defaults to "Wedding Invitation". */
  occasionTitle?: Localized;
}
