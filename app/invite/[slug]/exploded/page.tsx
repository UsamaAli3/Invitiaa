import type { Metadata } from "next";
import { namesInOrder } from "@/lib/couple";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExplodedView } from "@/components/invitation/blossom-seal/ExplodedView";
import { getInvitation, listInvitationSlugs } from "@/lib/invitations";

export async function generateStaticParams() {
  const slugs = await listInvitationSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/invite/[slug]/exploded">): Promise<Metadata> {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  if (!inv) return { title: "Invitation not found", robots: { index: false } };
  return {
    title: `${namesInOrder(inv)[0].en} & ${namesInOrder(inv)[1].en} — Anatomy of an invitation`,
    robots: { index: false, follow: false },
    alternates: { canonical: `/invite/${slug}/exploded` },
  };
}

/** Scroll-driven exploded view of the invitation's envelope. */
export default function ExplodedPage({ params }: PageProps<"/invite/[slug]/exploded">) {
  return (
    <Suspense
      fallback={
        <div
          className="fixed inset-0"
          style={{ background: "radial-gradient(ellipse at 50% 35%, #3a2a20 0%, #241812 55%, #140c08 100%)" }}
        />
      }
    >
      <Exploded params={params} />
    </Suspense>
  );
}

async function Exploded({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  if (!invitation) notFound();
  return <ExplodedView data={invitation} />;
}
