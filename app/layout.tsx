import type { Metadata, Viewport } from "next";
import { Amiri, Great_Vibes, Jost, Marcellus, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";

const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-great-vibes" });
const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-marcellus" });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const nastaliq = Noto_Nastaliq_Urdu({
  weight: ["400", "600"],
  subsets: ["arabic"],
  variable: "--font-nastaliq",
  preload: false,
});
const amiri = Amiri({ weight: "400", subsets: ["arabic"], variable: "--font-amiri", preload: false });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Invitea — Digital Invitations",
  description: "Beautiful digital invitations for weddings and celebrations in the UAE and Pakistan.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f1e6" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1712" },
  ],
};

/**
 * Applies a saved / URL-requested language before first paint so Urdu visitors
 * don't see an English flash. React then takes over (see LangProvider).
 */
const langBootScript = `(function(){try{var d=document.documentElement,u=new URL(location.href),q=u.searchParams.get('lang'),h=(location.hash||'').slice(1).toLowerCase(),l=null;
if(q==='ur'||q==='en')l=q;else if(h==='ur'||h==='en')l=h;else{var s=localStorage.getItem('invitea:lang');if(s==='ur'||s==='en')l=s;}
if(l){d.lang=l;d.dir=l==='ur'?'rtl':'ltr';d.setAttribute('data-lang-pref',l);d.setAttribute('data-lang-pending','');setTimeout(function(){d.removeAttribute('data-lang-pending')},2500);}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fontVars = [greatVibes, marcellus, jost, nastaliq, amiri].map((f) => f.variable).join(" ");
  return (
    <html lang="en" dir="ltr" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: langBootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
