import { readFile } from "node:fs/promises";
import { namesInOrder } from "@/lib/couple";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ui } from "@/lib/i18n";
import { getInvitation } from "@/lib/invitations";

export const alt = "Digital invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontsDir = join(process.cwd(), "assets", "fonts");

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [inv, greatVibes, marcellus] = await Promise.all([
    getInvitation(slug),
    readFile(join(fontsDir, "GreatVibes-Regular.ttf")),
    readFile(join(fontsDir, "Marcellus-Regular.ttf")),
  ]);

  const bride = (inv && namesInOrder(inv)[0].en) ?? "Invitea";
  const groom = (inv && namesInOrder(inv)[1].en) ?? "";
  const date = inv?.mainDateLabel.en ?? "";
  const monogram = inv?.monogram ?? "I";
  const occasion = (inv?.occasionTitle ?? ui.defaultOccasion).en;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 70,
          background: "radial-gradient(ellipse at 40% 40%, #3a2a20 0%, #241812 60%, #140c08 100%)",
          fontFamily: "Marcellus",
        }}
      >
        {/* envelope */}
        <div
          style={{
            position: "relative",
            width: 270,
            height: 540,
            display: "flex",
            borderRadius: 18,
            background: "linear-gradient(170deg, #fbf7ef 0%, #f2e9d9 60%, #f7f0e4 100%)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.55)",
            overflow: "hidden",
          }}
        >
          <svg width="270" height="540" viewBox="0 0 360 760" style={{ position: "absolute", top: 0, left: 0 }}>
            <path d="M0 0 H360 V64 L180 395 L0 64 Z" fill="#f6efe2" />
            <path d="M-4 62 L180 395 L364 62" fill="none" stroke="#ece0c7" strokeWidth="16" />
            <path d="M-4 57 L180 390 L364 57" fill="none" stroke="#fffaf0" strokeWidth="1.5" />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 135 - 46,
              top: 280 - 46,
              width: 92,
              height: 92,
              borderRadius: 46,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "radial-gradient(circle at 38% 32%, #fbebb8 0%, #e2c47e 35%, #b8913f 70%, #86611f 100%)",
              boxShadow: "0 6px 12px rgba(58,42,16,0.45)",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                border: "1.5px solid rgba(125,90,28,0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "Great Vibes",
                fontSize: 26,
                color: "#6a4b14",
              }}
            >
              {monogram}
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 60,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              fontFamily: "Great Vibes",
              fontSize: 34,
              color: "#b9a37a",
            }}
          >
            You are invited to
          </div>
        </div>

        {/* names */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", maxWidth: 620 }}>
          <div style={{ fontSize: 22, letterSpacing: 8, color: "#c2a165", textTransform: "uppercase" }}>{occasion}</div>
          <div style={{ fontFamily: "Great Vibes", fontSize: 112, color: "#e6d3a3", lineHeight: 1.1, marginTop: 18 }}>
            {bride}
          </div>
          {groom && <div style={{ fontFamily: "Great Vibes", fontSize: 56, color: "#c2a165", lineHeight: 1 }}>&amp;</div>}
          {groom && (
            <div style={{ fontFamily: "Great Vibes", fontSize: 112, color: "#e6d3a3", lineHeight: 1.1 }}>{groom}</div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 22 }}>
            <div style={{ width: 70, height: 1, background: "#a8833f" }} />
            <div style={{ fontSize: 30, letterSpacing: 6, color: "#f1e7d6" }}>{date}</div>
            <div style={{ width: 70, height: 1, background: "#a8833f" }} />
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Great Vibes", data: greatVibes, style: "normal", weight: 400 },
        { name: "Marcellus", data: marcellus, style: "normal", weight: 400 },
      ],
    },
  );
}
