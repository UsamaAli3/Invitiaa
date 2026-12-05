# Invitea — digital invitations

Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind CSS v4 + Motion.

```bash
npm install
npm run dev          # open http://localhost:3000/invite/<slug> (the home page is a 404 on purpose)
npm run build && npm start
```

Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://invitea.ae`) in production so canonical and Open Graph URLs are absolute and correct.

## The "Blossom Seal" template

`/invite/[slug]` renders the template from one `InvitationData` object (`lib/types.ts`). Nothing about a specific couple is hard-coded.

| Path | What it is |
| --- | --- |
| `components/invitation/blossom-seal/` | Template components (Envelope, WaxSeal, GardenScene, Petals, Hero, Countdown, EventsTimeline, RsvpForm, LanguageToggle, Footer) |
| `lib/i18n.ts` | All fixed UI text as `{ en, ur }`, plus Urdu-digit helper |
| `lib/invitations.ts` | `getInvitation(slug)`: the single data-access point |
| `data/usama-muntha.ts` | Usama & Muntaha: all events (`usama-muntaha-440766`) and Walima only (`usama-muntaha-walima-915311`) |
| `app/invite/[slug]/opengraph-image.tsx` | WhatsApp/social link preview (envelope + names) |
| `app/api/rsvp/route.ts` | RSVP endpoint (zod-validated) |
| `app/scene/[variant]/route.ts` | Prerendered SVG art (garden, envelope paper) served as images |

`/invite/[slug]/exploded` is a scroll-driven exploded view of the same envelope (`ExplodedView.tsx`): scrolling down tilts it, lifts the seal, flap and card apart with labels, then reassembles them in sequence; scrolling up plays it backwards.

Language: `?lang=ur` or `#ur` in the link forces Urdu; otherwise the guest's last choice (localStorage), otherwise `defaultLang`.

## Creating a new invitation

1. Add a file in `data/`, e.g. `data/sara-bilal.ts`:

   ```ts
   import type { InvitationData } from "@/lib/types";

   export const saraBilal: InvitationData = {
     slug: "sara-bilal",                  // becomes /invite/sara-bilal
     monogram: "S&B",                     // engraved on the wax seal
     bride: { en: "Sara", ur: "سارہ" },
     groom: { en: "Bilal", ur: "بلال" },
     hostsLine: { en: "…", ur: "…" },
     inviteText: { en: "…", ur: "…" },
     mainDateLabel: { en: "12 · 03 · 2027", ur: "۱۲ مارچ ۲۰۲۷" },
     countdownTarget: "2027-03-12T19:00:00+05:00", // ISO with the venue's timezone
     countdownLabel: { en: "Counting down to the Nikah", ur: "نکاح میں باقی وقت" },
     rsvpDeadline: { en: "Kindly respond by 1 March 2027", ur: "…" },
     events: [
       {
         id: "nikah",                     // stable id, stored with RSVPs
         name: { en: "Nikah", ur: "نکاح" },
         dateLabel: { en: "Friday, 12 March 2027", ur: "…" },
         timeLabel: { en: "7:00 PM", ur: "شام ۷:۰۰" },
         venue: { en: "Pearl Continental, Lahore", ur: "…" },
         note: { en: "Dinner to follow", ur: "…" },   // optional
         mapQuery: "Pearl Continental Lahore",          // Google Maps search text
       },
     ],
     family: { en: "With love, the … families", ur: "…" },
     defaultLang: "ur",
     heroKicker: { en: "We are getting married", ur: "…" },       // optional line above the names
     occasionTitle: { en: "Nikah Invitation", ur: "دعوتِ نکاح" }, // optional; default "Wedding Invitation"
     heroImage: "/photos/sara-bilal.jpg",  // optional real photo instead of the illustrated scene
     musicUrl: "/music/sara-bilal.mp3",   // optional; only plays after the guest taps
   };
   ```

2. Register it in `lib/invitations.ts`:

   ```ts
   const invitations = { [usamaMuntha.slug]: usamaMuntha, [saraBilal.slug]: saraBilal };
   ```

3. Share `https://<site>/invite/sara-bilal` (add `?lang=ur` to open in Urdu).

Write Urdu dates and times with Urdu digits in the data. The template converts only the numbers it generates itself (the countdown).

**Moving to a database:** replace the body of `getInvitation()` (and `listInvitationSlugs()`, which lists the slugs prerendered at build time) with a query. Pages, metadata, the OG image and the RSVP API all go through these functions. Other slugs render on first request.

## How RSVPs are stored

- The form `POST`s JSON to `/api/rsvp`: `{ slug, name, phone, attending, events[], message, lang }`.
- The route validates it with zod (`lib/rsvp-schema.ts`), checks the slug exists, and keeps only event ids that belong to that invitation.
- `lib/rsvp-store.ts` writes to **`.data/rsvps.json`** (git-ignored). Writes are serialised and atomic, and each record gets `id`, `createdAt` and `updatedAt`. A guest replying again with the same phone number (or the same name, if no phone) **updates** their record instead of adding a duplicate.
- The guest's browser also keeps their reply in `localStorage` (`invitea:rsvp:<slug>`), so a returning guest sees their answer and can change it.

- **Email notice:** each reply (and each changed reply) is also emailed to the host through Gmail (`lib/rsvp-email.ts`). It is sent after the guest's response, so a slow or failed email never blocks or loses an RSVP. Set in `.env.local`:

  ```bash
  GMAIL_USER=sender@gmail.com            # the Gmail account that sends
  GMAIL_APP_PASSWORD=abcd efgh ijkl mnop  # Google App Password (needs 2-Step Verification)
  RSVP_NOTIFY_TO=host@gmail.com           # recipients, comma-separated; defaults to GMAIL_USER
  ```

  Without `GMAIL_USER` / `GMAIL_APP_PASSWORD`, emails are skipped (a warning is logged) and RSVPs still save.

⚠️ The JSON file works for local development and a single long-running server only. On serverless hosting (e.g. Vercel) the filesystem is read-only or temporary, so replace `saveRsvp()` with a database insert before launch. Its signature can stay the same.

## RSVP dashboard (`/admin`)

A private page listing every reply, with:
- totals (replies, accepted, declined, plus how many are coming to each event)
- All / Accepted / Declined filters
- each guest's WhatsApp link, chosen events, message and reply time
- CSV export (`/admin/rsvps.csv?slug=…`)

**Access is by email and password**, set in server environment variables. In development these live in `.env.local`, which is git-ignored:

```bash
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=a-long-unique-password
ADMIN_SESSION_SECRET=at-least-32-random-characters   # signs the login cookie
```

Restart the server after changing them. In production, set the same three variables in your host's environment settings; never commit them. Changing `ADMIN_SESSION_SECRET` signs everyone out.

Security details (`lib/admin-auth.ts`):
- Credentials are compared in constant time.
- After 5 failed attempts, that IP is locked out for 15 minutes.
- The session is an HMAC-signed `httpOnly`, `SameSite=Strict` cookie scoped to `/admin`, valid for 7 days.
- The pages are marked `noindex`, and the CSV endpoint returns 401 without a session.
- The lockout counter is kept in memory, which suits a single server. Use a shared store (e.g. Redis) if you run several instances.

## Performance notes

- On first load only the envelope is rendered. It can't be opened without JavaScript, so the page behind it is not server-rendered. Its code and art are prefetched while the browser is idle and mounted when the seal is tapped.
- Decorative art (the Riviera hero layers: back, palms, balustrade corners; and the envelope paper) is prerendered SVG served as images (`lib/riviera-scene.ts`, `lib/envelope-paper.ts`), which keeps the DOM small and avoids repainting SVG filters every frame. Each layer is animated with transform/opacity only (settle-in zoom, palm sway, parallax), so motion stays smooth on phones. **When you change that art, bump the version in `lib/scene-urls.ts`**, because the files are cached as immutable.
- Urdu fonts (Noto Nastaliq ~240KB, Amiri) only download when Urdu text is actually shown.
