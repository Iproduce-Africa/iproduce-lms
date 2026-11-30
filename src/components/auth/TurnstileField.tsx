"use client";

import { useCallback, useRef } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

interface TurnstileFieldProps {
  siteKey: string;
  onToken: (token: string | null) => void;
  /** Bump to remount/reset the widget after a token is consumed. */
  resetKey?: number;
}

export function TurnstileField({
  siteKey,
  onToken,
  resetKey = 0,
}: TurnstileFieldProps) {
  const ref = useRef<TurnstileInstance | null>(null);

  const handleSuccess = useCallback(
    (token: string) => {
      onToken(token);
    },
    [onToken],
  );

  const handleExpire = useCallback(() => {
    onToken(null);
  }, [onToken]);

  const handleError = useCallback(() => {
    onToken(null);
  }, [onToken]);

  return (
    <div className="flex justify-center">
      <Turnstile
        key={resetKey}
        ref={ref}
        siteKey={siteKey}
        onSuccess={handleSuccess}
        onExpire={handleExpire}
        onError={handleError}
        options={{
          theme: "light",
          size: "flexible",
        }}
      />
    </div>
  );
}

