"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { deleteRsvpAction, type DeleteRsvpState } from "./actions";

const inputCls =
  "block min-h-10 w-full rounded-xl border border-[var(--glass-border)] bg-[var(--field-bg)] px-3 text-sm text-[var(--text)] outline-none focus:border-gold";

export function DeleteRsvpForm({
  guestName,
  rsvpId,
  slug,
}: {
  guestName: string;
  rsvpId: string;
  slug: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${guestName}'s RSVP`}
        className="min-h-9 rounded-full border border-[#a14a33]/50 px-3 text-xs text-[#a14a33] hover:bg-[#a14a33]/10"
      >
        Delete
      </button>
    );
  }

  return (
    <DeleteConfirmation
      guestName={guestName}
      rsvpId={rsvpId}
      slug={slug}
      onCancel={() => setConfirming(false)}
    />
  );
}

function DeleteConfirmation({
  guestName,
  rsvpId,
  slug,
  onCancel,
}: {
  guestName: string;
  rsvpId: string;
  slug: string;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState<DeleteRsvpState, FormData>(deleteRsvpAction, {});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const passwordId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${passwordId}-title`}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="fixed inset-0 m-auto w-[min(100%-2rem,28rem)] rounded-2xl border border-[var(--glass-border)] bg-[var(--page-bg)] p-6 text-[var(--text)] shadow-2xl backdrop:bg-black/60"
    >
      <h2 id={`${passwordId}-title`} className="font-display text-xl">
        Delete RSVP
      </h2>
      <p className="mt-2 text-sm text-[var(--text-muted)]">
        Permanently delete {guestName}&apos;s reply? Enter the admin password to continue.
      </p>
      <form action={action} className="mt-5 space-y-3">
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="id" value={rsvpId} />
        <label htmlFor={passwordId} className="sr-only">
          Admin password required to delete this RSVP
        </label>
        <input
          id={passwordId}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          placeholder="Admin password"
          className={inputCls}
        />
        {state.error && (
          <p role="alert" className="text-sm text-[#a14a33] dark:text-[#f0a48c]">
            {state.error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="min-h-10 rounded-full border border-[var(--glass-border)] px-4 text-sm disabled:opacity-70"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="min-h-10 rounded-full bg-[#a14a33] px-4 text-sm text-white disabled:opacity-70"
          >
            {pending ? "Deleting…" : "Delete RSVP"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
