import type { Metadata } from "next";
import { namesInOrder } from "@/lib/couple";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlossomSeal } from "@/components/invitation/blossom-seal/BlossomSeal";
import { ui } from "@/lib/i18n";
import { getInvitation, listInvitationSlugs } from "@/lib/invitations";

export async function generateStaticParams() {
  const slugs = await listInvitationSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/invite/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  if (!inv) return { title: "Invitation not found", robots: { index: false } };

  const occasion = (inv.occasionTitle ?? ui.defaultOccasion).en;
  const title = `${namesInOrder(inv)[0].en} & ${namesInOrder(inv)[1].en} — ${occasion}`;
  const description = `${ui.youAreInvited.en} celebrate with ${namesInOrder(inv)[0].en} & ${namesInOrder(inv)[1].en} · ${inv.mainDateLabel.en}`;

  return {
    title,
    description,
    robots: { index: false, follow: false }, // private invitations
    alternates: { canonical: `/invite/${slug}` },
    openGraph: { title, description, type: "website", url: `/invite/${slug}`, locale: "en_AE", alternateLocale: ["ur_PK"] },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function InvitePage({ params }: PageProps<"/invite/[slug]">) {
  // params are request data for slugs not prerendered, so read them inside Suspense.
  // The fallback is the envelope's backdrop, so the static shell already looks right.
  return (
    <Suspense
      fallback={
        <div
          className="fixed inset-0"
          style={{ background: "radial-gradient(ellipse at 50% 40%, #3a2a20 0%, #241812 55%, #140c08 100%)" }}
        />
      }
    >
      <Invitation params={params} />
    </Suspense>
  );
}

async function Invitation({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  if (!invitation) notFound();
  return <BlossomSeal data={invitation} />;
}
