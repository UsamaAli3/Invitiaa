import type { InvitationData, Localized } from "./types";

/** The couple's names in display order: bride first unless the invitation sets groomFirst. */
export function namesInOrder(d: Pick<InvitationData, "bride" | "groom" | "groomFirst">): [Localized, Localized] {
  return d.groomFirst ? [d.groom, d.bride] : [d.bride, d.groom];
}
