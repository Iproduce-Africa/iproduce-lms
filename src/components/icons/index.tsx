import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function MailIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <path
        d="M2.5 6.5l7.5 5 7.5-5M3.5 15.5h13a1 1 0 001-1V5.5a1 1 0 00-1-1h-13a1 1 0 00-1 1v9a1 1 0 001 1z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LockIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <rect x="4" y="9" width="12" height="9" rx="1.5" />
      <path
        d="M7 9V6.5a3 3 0 016 0V9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EyeIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <path
        d="M2.5 10s2.5-5 7.5-5 7.5 5 7.5 5-2.5 5-7.5 5-7.5-5-7.5-5z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2" />
    </svg>
  );
}

export function EyeOffIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <path
        d="M3 3l14 14M7.5 7.8A3.5 3.5 0 0010 13.5a3.5 3.5 0 002.5-1M4.2 5.5C2.8 6.6 1.8 8 1.3 9.5c0 0 2.5 5 8.7 5 1.2 0 2.3-.3 3.3-.7M12.5 6.2A3.5 3.5 0 0115.5 10c0 .5-.1 1-.3 1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowRightIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
      {...props}
    >
      <path
        d="M4 10h12M12 6l4 4-4 4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
      {...props}
    >
      <path
        d="M16 10H4M8 6l-4 4 4 4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
      {...props}
    >
      <path
        d="M2 6l3 3 5-5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden {...props}>
      <path
        d="M18.8 10.2c0-.6-.1-1.3-.2-1.8H10v3.4h5c-.2 1.2-1 2.8-2.7 3.9l-.1.7 3.8 2.9.3-.3c1.7-1.6 2.7-3.9 2.7-6.8z"
        fill="#4285F4"
      />
      <path
        d="M10 19c2.4 0 4.4-.8 5.9-2.1l-2.8-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8l-.1.1-2.8 2.2-.1.1C3.6 16.9 6.5 19 10 19z"
        fill="#34A853"
      />
      <path
        d="M4.9 11.8A5.7 5.7 0 014.6 10c0-.6.1-1.3.3-1.8l-.1-.1-2.8-2.2-.1-.1C1.2 7.5 1 8.7 1 10s.2 2.5.8 3.9l3.1-2.1z"
        fill="#FBBC05"
      />
      <path
        d="M10 4.8c1.3 0 2.2.6 2.7 1l2-2C14.4 2.3 12.4 1.5 10 1.5 6.5 1.5 3.6 3.6 2.2 6.7l3.1 2.1c.7-2.2 2.7-3.8 5.1-3.8z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function SsoIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <circle cx="6" cy="10" r="2.5" />
      <circle cx="14" cy="6" r="2.5" />
      <circle cx="14" cy="14" r="2.5" />
      <path d="M8.3 9.1l3.4-2M8.3 10.9l3.4 2" strokeLinecap="round" />
    </svg>
  );
}

export function UserIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <circle cx="10" cy="7" r="3" />
      <path
        d="M4 17c0-3.3 2.7-6 6-6s6 2.7 6 6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
