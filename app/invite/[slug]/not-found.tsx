export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-2xl text-[var(--heading-gold)]">Invitation not found</h1>
      <p lang="ur" className="text-[var(--text-muted)]">
        دعوت نامہ نہیں ملا
      </p>
      <p className="text-sm text-[var(--text-muted)]">Please check the link you were sent.</p>
    </main>
  );
}
