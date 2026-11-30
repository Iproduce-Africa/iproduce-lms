import type { SVGProps } from "react";
import type { SocialPlatform } from "@/lib/social-links";

type IconProps = SVGProps<SVGSVGElement>;

export function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M13.5 21v-7.5h2.52l.38-2.93H13.5V8.7c0-.85.24-1.43 1.45-1.43h1.55V4.65c-.27-.04-1.19-.12-2.26-.12-2.24 0-3.77 1.37-3.77 3.88v2.16H8v2.93h2.47V21h3.03Z" />
    </svg>
  );
}

export function XSocialIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M17.53 4h2.7l-5.9 6.75L21.25 20h-5.44l-4.26-5.57L6.68 20h-2.7l6.31-7.22L4.75 4h5.58l3.85 5.09L17.53 4Zm-.95 14.38h1.5L8.44 5.53h-1.6l9.74 12.85Z" />
    </svg>
  );
}

export function LinkedInIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M6.94 8.88H4.13V20h2.81V8.88ZM5.54 4a1.68 1.68 0 1 0 0 3.36 1.68 1.68 0 0 0 0-3.36ZM13 10.6V8.88h-2.7V20h2.81v-5.53c0-1.46.66-2.42 1.99-2.42 1.14 0 1.72.78 1.72 2.42V20h2.81v-6.2c0-2.75-1.47-4.16-3.63-4.16-1.63 0-2.5.86-3 1.62Z" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
      {...props}
    >
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.7" cy="7.3" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GitHubIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 3.5a8.5 8.5 0 0 0-2.69 16.57c.43.08.58-.18.58-.41v-1.6c-2.36.51-2.86-1-2.86-1-.39-.98-.95-1.24-.95-1.24-.77-.53.06-.52.06-.52.86.06 1.31.88 1.31.88.76 1.3 2 .93 2.49.71.08-.55.3-.93.54-1.14-1.89-.21-3.87-.94-3.87-4.2 0-.93.33-1.68.87-2.28-.09-.21-.38-1.08.08-2.25 0 0 .71-.23 2.34.87a8.15 8.15 0 0 1 4.26 0c1.62-1.1 2.34-.87 2.34-.87.46 1.17.17 2.04.08 2.25.54.6.87 1.35.87 2.28 0 3.27-1.99 3.99-3.88 4.2.3.26.58.78.58 1.58v2.33c0 .23.15.5.59.41A8.5 8.5 0 0 0 12 3.5Z" />
    </svg>
  );
}

export function YouTubeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M20.6 7.68a2.24 2.24 0 0 0-1.58-1.59C17.63 5.71 12 5.71 12 5.71s-5.63 0-7.02.38A2.24 2.24 0 0 0 3.4 7.68 23.5 23.5 0 0 0 3.02 12c0 1.46.13 2.91.38 4.32.2.77.81 1.38 1.58 1.59 1.39.38 7.02.38 7.02.38s5.63 0 7.02-.38a2.24 2.24 0 0 0 1.58-1.59c.25-1.41.38-2.86.38-4.32s-.13-2.91-.38-4.32ZM10.2 14.66V9.34L14.86 12l-4.66 2.66Z" />
    </svg>
  );
}

export function WebsiteIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="8.25" />
      <path d="M3.75 12h16.5M12 3.75c2.3 2.29 3.45 5.04 3.45 8.25S14.3 18 12 20.25C9.7 17.96 8.55 15.21 8.55 12S9.7 6.04 12 3.75Z" />
    </svg>
  );
}

export function SocialPlatformIcon({
  platform,
  ...props
}: IconProps & { platform: SocialPlatform }) {
  switch (platform) {
    case "facebook":
      return <FacebookIcon {...props} />;
    case "x":
      return <XSocialIcon {...props} />;
    case "linkedin":
      return <LinkedInIcon {...props} />;
    case "instagram":
      return <InstagramIcon {...props} />;
    case "github":
      return <GitHubIcon {...props} />;
    case "youtube":
      return <YouTubeIcon {...props} />;
    case "website":
      return <WebsiteIcon {...props} />;
  }
}
