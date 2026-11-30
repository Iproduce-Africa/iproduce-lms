import { format } from "date-fns";
import type { CSSProperties } from "react";
import type {
  CertificateColors,
  CertificateDesignSlug,
} from "@/lib/admin/certificate-designs";

const scriptFont: CSSProperties = {
  fontFamily: '"Segoe Script", "Brush Script MT", "Savoye LET", cursive',
};

export interface CertificatePreviewProps {
  design: CertificateDesignSlug;
  colors: CertificateColors;
  title: string;
  description: string;
  signatoryName: string;
  signatoryTitle: string;
  /** Multiplier applied to the title's base size (1 = default). */
  titleScale?: number;
  /** Optional institution branding; falls back to iProduce assets. */
  institutionName?: string;
  logoUrl?: string | null;
  signatureUrl?: string | null;
  courseTitle?: string;
  recipientName?: string;
  dateLabel?: string;
  credentialCode?: string;
  className?: string;
}

const IPRODUCE_LOGO_SRC = "/images/full-logo-row-no-bg.png";

interface CertificateContent {
  title: string;
  presentedLine: string;
  recipientName: string;
  description: string;
  signatoryName: string;
  signatoryLabel: string;
  dateLabel: string;
  credentialCode: string;
  institutionName: string;
  /** Custom institution logo when provided; otherwise null. */
  customLogoSrc: string | null;
  signatureSrc: string;
}

interface TemplateProps {
  content: CertificateContent;
  colors: CertificateColors;
  /** Title font size in cqw, already scaled. */
  titleSize: (base: number) => string;
}

/**
 * Renders a certificate design at any size: the wrapper is a CSS container
 * and every measurement inside uses cqw units, so the same markup powers
 * tiny picker thumbnails and the full-size preview.
 */
export function CertificatePreview({
  design,
  colors,
  title,
  description,
  signatoryName,
  signatoryTitle,
  titleScale = 1,
  institutionName,
  logoUrl,
  signatureUrl,
  courseTitle,
  recipientName,
  dateLabel,
  credentialCode,
  className,
}: CertificatePreviewProps) {
  const content: CertificateContent = {
    title: title.trim() || "Certificate of Achievement",
    presentedLine: "This certificate is proudly presented to",
    recipientName: recipientName?.trim() || "Name Surname",
    description:
      description.trim() ||
      (courseTitle
        ? `For successfully completing ${courseTitle}.`
        : "Awarded for successfully completing all modules and assessments."),
    signatoryName: signatoryName.trim(),
    signatoryLabel: signatoryTitle.trim() || "Signature",
    dateLabel: dateLabel ?? format(new Date(), "MMMM d, yyyy"),
    credentialCode: credentialCode ?? "IP-2026-SAMPLE01",
    institutionName: institutionName?.trim() ?? "",
    customLogoSrc: logoUrl?.trim() || null,
    signatureSrc: signatureUrl || OFFICIAL_SIGNATURE_SRC,
  };

  const Template = templates[design] ?? templates["classic-corners"];
  const titleSize = (base: number) => `${(base * titleScale).toFixed(2)}cqw`;

  return (
    <div className={className} style={{ containerType: "inline-size" }}>
      <div className="relative aspect-[99/70] w-full overflow-hidden bg-white">
        <Template content={content} colors={colors} titleSize={titleSize} />
      </div>
    </div>
  );
}

function BrandLogo({
  content,
  imgClassName,
  className,
  nameColor = "#5c6470",
}: {
  content: CertificateContent;
  /** Height of the logo image, e.g. "h-[4.2cqw]". */
  imgClassName: string;
  className?: string;
  nameColor?: string;
}) {
  const hasCustomLogo = Boolean(content.customLogoSrc);

  return (
    <div className={`flex flex-col items-center gap-[0.5cqw] ${className ?? ""}`}>
      {hasCustomLogo ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={content.customLogoSrc!}
            alt={content.institutionName || "Institution logo"}
            className={`w-auto max-w-[26cqw] object-contain ${imgClassName}`}
          />
          {content.institutionName && (
            <span
              className="max-w-[30cqw] text-center text-[1.5cqw] leading-tight font-semibold tracking-[0.14em] uppercase"
              style={{ color: nameColor }}
            >
              {content.institutionName}
            </span>
          )}
          <div
            className="mt-[0.35cqw] flex items-center gap-[0.55cqw]"
            style={{ color: nameColor }}
          >
            <span className="text-[1.05cqw] leading-none font-medium tracking-[0.08em] uppercase opacity-75">
              Powered by
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={IPRODUCE_LOGO_SRC}
              alt="iProduce"
              className="h-[1.85cqw] w-auto max-w-[14cqw] object-contain opacity-90"
            />
          </div>
        </>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={IPRODUCE_LOGO_SRC}
            alt="iProduce"
            className={`w-auto max-w-[26cqw] object-contain ${imgClassName}`}
          />
          {content.institutionName && (
            <span
              className="max-w-[30cqw] text-center text-[1.5cqw] leading-tight font-semibold tracking-[0.14em] uppercase"
              style={{ color: nameColor }}
            >
              {content.institutionName}
            </span>
          )}
        </>
      )}
    </div>
  );
}

/** The institutional signature shown on every certificate's signatory line. */
const OFFICIAL_SIGNATURE_SRC = "/images/signature.png";

function SignatureBlock({
  script,
  label,
  color,
  lineColor,
  official = false,
  signatureSrc,
}: {
  script?: string;
  label: string;
  color: string;
  lineColor: string;
  /**
   * Show the official signature above the line, with the signatory's
   * printed name and title beneath it.
   */
  official?: boolean;
  /** Signature image; falls back to the iProduce signature. */
  signatureSrc?: string;
}) {
  const hasName = official && Boolean(script?.trim());

  return (
    <div className="flex w-[26cqw] flex-col items-center">
      {official ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={signatureSrc ?? OFFICIAL_SIGNATURE_SRC}
          alt="Official signature"
          className="h-[4.6cqw] w-auto max-w-full object-contain"
        />
      ) : (
      <span
        className="min-h-[3.4cqw] text-[2.4cqw] leading-none"
        style={{ ...scriptFont, color }}
      >
        {script || " "}
      </span>
      )}
      <span
        className="mt-[0.4cqw] w-full border-t-[0.15cqw]"
        style={{ borderColor: lineColor }}
      />
      {hasName && (
        <span
          className="mt-[0.8cqw] text-[1.7cqw] leading-none font-semibold"
          style={{ color }}
        >
          {script}
        </span>
      )}
      <span
        className={
          hasName
            ? "mt-[0.4cqw] text-[1.3cqw] tracking-[0.18em] uppercase opacity-80"
            : "mt-[0.9cqw] text-[1.5cqw] font-semibold tracking-[0.18em] uppercase"
        }
        style={{ color }}
      >
        {label}
      </span>
    </div>
  );
}

function RosetteBadge({
  colors,
  className,
  topLine = "BEST",
  bottomLine = "AWARD",
}: {
  colors: CertificateColors;
  className?: string;
  topLine?: string;
  bottomLine?: string;
}) {
  return (
    <svg viewBox="0 0 100 132" className={className} aria-hidden>
      <polygon
        points="32,78 46,124 38,116 31,130 16,84"
        fill={colors.accent}
        opacity="0.9"
      />
      <polygon
        points="68,78 84,84 69,130 62,116 54,124"
        fill={colors.accent}
        opacity="0.9"
      />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke={colors.accent}
        strokeWidth="12"
        strokeDasharray="7 5"
      />
      <circle cx="50" cy="50" r="38" fill={colors.accent} />
      <circle cx="50" cy="50" r="29" fill={colors.primary} />
      <circle
        cx="50"
        cy="50"
        r="25"
        fill="none"
        stroke={colors.accent}
        strokeWidth="1.6"
      />
      <text
        x="50"
        y="47"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10.5"
        fontStyle="italic"
      >
        {topLine}
      </text>
      <text
        x="50"
        y="60"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="11"
        fontWeight="700"
      >
        {bottomLine}
      </text>
    </svg>
  );
}

function CredentialLine({
  content,
  color,
  className,
}: {
  content: CertificateContent;
  color: string;
  className?: string;
}) {
  return (
    <p
      className={`text-[1.4cqw] tracking-wider ${className ?? ""}`}
      style={{ color }}
    >
      Credential ID: {content.credentialCode}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Elegant Wave — dark header band, gold sweep, left ribbon badge   */
/* ------------------------------------------------------------------ */

function ElegantWave({ content, colors, titleSize }: TemplateProps) {
  return (
    <div className="absolute inset-0" style={{ background: "#fbfaf6" }}>
      <svg
        viewBox="0 0 990 700"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        <rect x="64" y="0" width="96" height="700" fill={colors.primary} />
        <rect x="72" y="0" width="80" height="700" fill={colors.accent} opacity="0.25" />
        <path d="M0 0 H990 V96 C660 236 360 96 0 232 Z" fill={colors.primary} />
        <path
          d="M990 96 C660 236 360 96 0 232 L0 260 C360 128 660 268 990 128 Z"
          fill={colors.accent}
        />
      </svg>

      <div className="absolute top-[4.5cqw] left-[6cqw] flex flex-col">
        <span
          className="font-serif leading-none font-bold tracking-[0.08em]"
          style={{ color: colors.accent, fontSize: titleSize(5) }}
        >
          {content.title.toUpperCase()}
        </span>
      </div>

      <RosetteBadge
        colors={colors}
        className="absolute top-[42cqw] left-[6.2cqw] w-[10.5cqw]"
      />

      <BrandLogo
        content={content}
        imgClassName="h-[4.5cqw]"
        className="absolute top-[14.5cqw] right-[8cqw]"
      />

      <div className="absolute top-[27cqw] right-[6cqw] left-[24cqw] flex flex-col items-center text-center">
        <p
          className="text-[2cqw] font-semibold tracking-[0.2em] uppercase"
          style={{ color: colors.primary }}
        >
          {content.presentedLine}
        </p>
        <p
          className="mt-[2.6cqw] text-[6cqw] leading-none"
          style={{ ...scriptFont, color: colors.primary }}
        >
          {content.recipientName}
        </p>
        <span
          className="mt-[1.6cqw] w-[52cqw] border-t-[0.15cqw]"
          style={{ borderColor: colors.accent }}
        />
        <p
          className="mt-[2.2cqw] line-clamp-3 max-w-[56cqw] text-[1.9cqw] leading-relaxed"
          style={{ color: "#5c6470" }}
        >
          {content.description}
        </p>
        <div className="mt-[4.2cqw] flex w-full items-end justify-center gap-[9cqw]">
          <SignatureBlock
            official
            signatureSrc={content.signatureSrc}
            script={content.signatoryName}
            label={content.signatoryLabel}
            color={colors.primary}
            lineColor={colors.accent}
          />
          <SignatureBlock
            script={content.dateLabel}
            label="Date"
            color={colors.primary}
            lineColor={colors.accent}
          />
        </div>
        <CredentialLine
          content={content}
          color="#9aa1ab"
          className="mt-[2.4cqw]"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Classic Corners — corner triangles, centered rosette             */
/* ------------------------------------------------------------------ */

function ClassicCorners({ content, colors, titleSize }: TemplateProps) {
  return (
    <div className="absolute inset-0 bg-white">
      <svg
        viewBox="0 0 990 700"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        <polygon points="0,0 250,0 0,105" fill={colors.primary} />
        <polygon points="0,0 130,0 0,190" fill={colors.accent} />
        <polygon points="990,0 740,0 990,105" fill={colors.primary} />
        <polygon points="990,0 860,0 990,190" fill={colors.accent} />
        <polygon points="0,700 250,700 0,595" fill={colors.primary} />
        <polygon points="0,700 130,700 0,510" fill={colors.accent} />
        <polygon points="990,700 740,700 990,595" fill={colors.primary} />
        <polygon points="990,700 860,700 990,510" fill={colors.accent} />
      </svg>

      <div className="absolute inset-x-[10cqw] top-[5.5cqw] bottom-[5cqw] flex flex-col items-center text-center">
        <BrandLogo content={content} imgClassName="h-[4.2cqw]" />
        <h2
          className="mt-[1.4cqw] font-serif leading-tight font-bold"
          style={{ color: "#151b26", fontSize: titleSize(4.4) }}
        >
          {content.title}
        </h2>
        <p className="mt-[2.2cqw] text-[2cqw]" style={{ color: "#3c4553" }}>
          {content.presentedLine}
        </p>
        <p
          className="mt-[2.2cqw] text-[6.2cqw] leading-none"
          style={{ ...scriptFont, color: "#151b26" }}
        >
          {content.recipientName}
        </p>
        <span
          className="mt-[1.2cqw] w-[46cqw] border-t-[0.15cqw]"
          style={{ borderColor: "#151b26" }}
        />
        <p
          className="mt-[2.4cqw] line-clamp-3 max-w-[62cqw] text-[1.9cqw] leading-relaxed italic"
          style={{ color: "#5c6470" }}
        >
          {content.description}
        </p>

        <div className="mt-auto flex w-full items-end justify-between">
          <SignatureBlock
            official
            signatureSrc={content.signatureSrc}
            script={content.signatoryName}
            label={content.signatoryLabel}
            color="#3c4553"
            lineColor="#151b26"
          />
          <RosetteBadge colors={colors} className="w-[10cqw] shrink-0" />
          <SignatureBlock
            script={content.dateLabel}
            label="Date"
            color="#3c4553"
            lineColor="#151b26"
          />
        </div>
        <CredentialLine
          content={content}
          color="#9aa1ab"
          className="mt-[1.8cqw]"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Royal Frame — gilded border, wavy left band, badge top right     */
/* ------------------------------------------------------------------ */

function RoyalFrame({ content, colors, titleSize }: TemplateProps) {
  return (
    <div
      className="absolute inset-0 p-[1.6cqw]"
      style={{
        background: `linear-gradient(135deg, ${colors.accent}, #f4e3bd 45%, ${colors.accent})`,
      }}
    >
      <div className="relative size-full overflow-hidden bg-white">
        <svg
          viewBox="0 0 990 700"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden
        >
          <path
            d="M0 0 H150 C90 120 190 220 120 350 C60 470 170 580 110 700 H0 Z"
            fill={colors.primary}
          />
          <path
            d="M150 0 C90 120 190 220 120 350 C60 470 170 580 110 700"
            fill="none"
            stroke={colors.accent}
            strokeWidth="7"
            strokeDasharray="1 14"
            strokeLinecap="round"
          />
        </svg>

        <RosetteBadge
          colors={colors}
          className="absolute top-[7cqw] right-[7cqw] w-[9cqw]"
          topLine="✦"
          bottomLine="AWARD"
        />

        <div className="absolute inset-y-[5.5cqw] right-[17cqw] left-[19cqw] flex flex-col items-center text-center">
          <BrandLogo content={content} imgClassName="h-[4.2cqw]" />
          <h2
            className="mt-[1.6cqw] leading-tight font-serif font-semibold tracking-[0.14em] uppercase"
            style={{ color: "#22262e", fontSize: titleSize(4.2) }}
          >
            {content.title}
          </h2>
          <p
            className="mt-[2.2cqw] text-[1.9cqw] font-medium tracking-[0.22em] uppercase"
            style={{ color: "#3c4553" }}
          >
            {content.presentedLine}
          </p>
          <p
            className="mt-[2.4cqw] text-[6.2cqw] leading-none"
            style={{ ...scriptFont, color: "#22262e" }}
          >
            {content.recipientName}
          </p>
          <p
            className="mt-[2.6cqw] line-clamp-3 max-w-[56cqw] text-[1.9cqw] leading-relaxed italic"
            style={{ color: "#6a7280" }}
          >
            {content.description}
          </p>
          <div className="mt-auto flex w-full items-end justify-between">
            <SignatureBlock
              official
              signatureSrc={content.signatureSrc}
              script={content.signatoryName}
              label={content.signatoryLabel}
              color="#3c4553"
              lineColor={colors.accent}
            />
            <SignatureBlock
              script={content.dateLabel}
              label="Date"
              color="#3c4553"
              lineColor={colors.accent}
            />
          </div>
          <CredentialLine
            content={content}
            color="#9aa1ab"
            className="mt-[1.8cqw]"
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Modern Arc — navy panel with gold arc, bold uppercase name       */
/* ------------------------------------------------------------------ */

function ModernArc({ content, colors, titleSize }: TemplateProps) {
  return (
    <div className="absolute inset-0" style={{ background: "#fdfdfb" }}>
      <svg
        viewBox="0 0 990 700"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        <path d="M0 0 H210 C330 220 330 480 210 700 H0 Z" fill={colors.primary} />
        <path
          d="M210 0 C330 220 330 480 210 700 H260 C380 480 380 220 260 0 Z"
          fill={colors.accent}
        />
        <g fill="#ffffff">
          <path d="M60 52 l6 12 13 2 -9 9 2 13 -12 -6 -12 6 2 -13 -9 -9 13 -2 Z" />
          <path d="M120 34 l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2 Z" />
          <path d="M104 96 l4 8 9 1 -6 6 1 9 -8 -4 -8 4 1 -9 -6 -6 9 -1 Z" />
        </g>
      </svg>

      <RosetteBadge
        colors={{ primary: colors.primary, accent: colors.accent }}
        className="absolute top-[24cqw] left-[17cqw] w-[11cqw]"
      />

      <div className="absolute inset-y-[5cqw] right-[6cqw] left-[36cqw] flex flex-col items-center text-center">
        <BrandLogo content={content} imgClassName="h-[4.2cqw]" />
        <h2
          className="mt-[1.4cqw] font-serif leading-tight tracking-[0.16em] uppercase"
          style={{ color: "#20242c", fontSize: titleSize(4.2) }}
        >
          {content.title}
        </h2>
        <div className="mt-[1.4cqw] flex w-full items-center justify-center gap-[1.6cqw]">
          <span className="w-[7cqw] border-t-[0.15cqw]" style={{ borderColor: "#20242c" }} />
          <span
            className="text-[1.7cqw] tracking-[0.3em] uppercase"
            style={{ color: "#4a515c" }}
          >
            Certificate
          </span>
          <span className="w-[7cqw] border-t-[0.15cqw]" style={{ borderColor: "#20242c" }} />
        </div>
        <p
          className="mt-[3.2cqw] text-[1.9cqw] font-medium tracking-[0.2em] uppercase"
          style={{ color: "#3c4553" }}
        >
          This certificate is presented to
        </p>
        <p
          className="mt-[2.2cqw] text-[4.6cqw] leading-none font-extrabold tracking-[0.06em] uppercase"
          style={{ color: "#191d24" }}
        >
          {content.recipientName}
        </p>
        <span
          className="mt-[1.3cqw] w-[44cqw] border-t-[0.18cqw]"
          style={{ borderColor: "#191d24" }}
        />
        <p
          className="mt-[2.6cqw] line-clamp-3 max-w-[50cqw] text-[1.9cqw] leading-relaxed"
          style={{ color: "#6a7280" }}
        >
          {content.description}
        </p>
        <div className="mt-auto flex w-full items-end justify-center gap-[8cqw]">
          <SignatureBlock
            script={content.dateLabel}
            label="Date"
            color="#3c4553"
            lineColor="#191d24"
          />
          <SignatureBlock
            official
            signatureSrc={content.signatureSrc}
            script={content.signatoryName}
            label={content.signatoryLabel}
            color="#3c4553"
            lineColor="#191d24"
          />
        </div>
        <CredentialLine
          content={content}
          color="#9aa1ab"
          className="mt-[1.8cqw]"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Geometric — inner card with diagonal corner stripes              */
/* ------------------------------------------------------------------ */

function Geometric({ content, colors, titleSize }: TemplateProps) {
  return (
    <div className="absolute inset-0" style={{ background: "#e8eaec" }}>
      <svg
        viewBox="0 0 990 700"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        <polygon points="0,0 300,0 0,140" fill={colors.primary} />
        <polygon points="150,0 260,0 0,260 0,200" fill={colors.accent} />
        <polygon points="990,0 690,0 990,140" fill={colors.primary} />
        <polygon points="840,0 730,0 990,200 990,260" fill={colors.accent} />
        <polygon points="0,700 300,700 0,560" fill={colors.primary} />
        <polygon points="150,700 260,700 0,440 0,500" fill={colors.accent} />
        <polygon points="990,700 690,700 990,560" fill={colors.primary} />
        <polygon points="840,700 730,700 990,500 990,440" fill={colors.accent} />
      </svg>

      <div
        className="absolute inset-[5cqw] flex flex-col items-center border-[0.2cqw] bg-white px-[8cqw] pt-[3cqw] pb-[3.5cqw] text-center shadow-[0_0.6cqw_2cqw_rgba(0,0,0,0.18)]"
        style={{ borderColor: colors.primary }}
      >
        <BrandLogo content={content} imgClassName="h-[4cqw]" />
        <h2
          className="mt-[1.2cqw] font-serif leading-tight tracking-[0.2em] uppercase"
          style={{ color: "#20242c", fontSize: titleSize(3.8) }}
        >
          {content.title}
        </h2>
        <div
          className="mt-[1.2cqw] flex items-center gap-[1cqw] text-[1.8cqw]"
          style={{ color: colors.primary }}
        >
          <span>◆</span>
          <span style={{ color: colors.accent }}>◆</span>
          <span>◆</span>
        </div>
        <p className="mt-[1.8cqw] text-[1.8cqw]" style={{ color: "#4a515c" }}>
          {content.presentedLine}
        </p>
        <p
          className="mt-[1.6cqw] text-[5.4cqw] leading-none"
          style={{ ...scriptFont, color: "#20242c" }}
        >
          {content.recipientName}
        </p>
        <p
          className="mt-[2cqw] line-clamp-3 max-w-[56cqw] text-[1.8cqw] leading-relaxed"
          style={{ color: "#6a7280" }}
        >
          {content.description}
        </p>
        <div className="mt-auto flex w-full items-end justify-between">
          <SignatureBlock
            official
            signatureSrc={content.signatureSrc}
            script={content.signatoryName}
            label={content.signatoryLabel}
            color="#4a515c"
            lineColor="#20242c"
          />
          <RosetteBadge
            colors={colors}
            className="w-[8.5cqw] shrink-0"
            topLine="TOP"
            bottomLine="AWARD"
          />
          <SignatureBlock
            script={content.dateLabel}
            label="Date"
            color="#4a515c"
            lineColor="#20242c"
          />
        </div>
        <CredentialLine
          content={content}
          color="#9aa1ab"
          className="mt-[1.4cqw]"
        />
      </div>
    </div>
  );
}

const templates: Record<
  CertificateDesignSlug,
  (props: TemplateProps) => React.ReactNode
> = {
  "elegant-wave": ElegantWave,
  "classic-corners": ClassicCorners,
  "royal-frame": RoyalFrame,
  "modern-arc": ModernArc,
  geometric: Geometric,
};
