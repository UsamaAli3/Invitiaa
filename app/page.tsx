import { notFound } from "next/navigation";

// No public landing page yet. Invitation links carry a random number so guests can't guess
// one from another, so the home page must not redirect to (and reveal) any of them.
export default function Home() {
  notFound();
}
