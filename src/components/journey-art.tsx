import Image from "next/image";

const positions = { clipboard: 0, pumps: 1, video: 2 } as const;

// The master is a three-panel watercolor. Size the whole strip for the
// device pixel ratio, then expose one square without transforming its pixels.
export function JourneyArt({
  art,
  className = "",
  card = false,
}: {
  art: keyof typeof positions;
  className?: string;
  card?: boolean;
}) {
  return (
    <span className={`spot ${className}`} data-art={art} aria-hidden="true">
      <Image
        src="/journey.webp"
        alt=""
        width={2172}
        height={724}
        quality={92}
        sizes={card ? "(max-width: 800px) 400px, (max-width: 1440px) 36vw, 520px" : art === "pumps" ? "432px" : "336px"}
        style={{ left: -100 * positions[art] + "%" }}
      />
    </span>
  );
}
