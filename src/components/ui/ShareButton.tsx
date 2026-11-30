"use client";

import { CheckIcon, ShareIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { useShare, type SharePayload } from "@/lib/use-share";

interface ShareButtonProps extends SharePayload {
  label?: string;
  variant?: "primary" | "secondary" | "outline";
  fullWidth?: boolean;
  className?: string;
}

/**
 * A labeled share button: native share sheet where available, otherwise
 * copies the link and confirms with "Link Copied!".
 */
export function ShareButton({
  title,
  text,
  url,
  label = "Share",
  variant = "secondary",
  fullWidth = false,
  className,
}: ShareButtonProps) {
  const { share, copied } = useShare();

  return (
    <Button
      variant={variant}
      fullWidth={fullWidth}
      className={className}
      onClick={() => void share({ title, text, url })}
    >
      {copied ? (
        <CheckIcon className="size-4" />
      ) : (
        <ShareIcon className="size-4" />
      )}
      {copied ? "Link Copied!" : label}
    </Button>
  );
}
