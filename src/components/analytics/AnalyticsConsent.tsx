"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/Button";
import { capturePageView, posthog } from "@/lib/analytics/posthog-client";
import { useAuth } from "@/lib/auth/auth-context";

type ConsentChoice = "granted" | "denied" | null;

interface ConsentContextValue {
  consent: ConsentChoice;
  openPreferences: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);
const consentCookie = "iproduce_analytics_consent";

function readConsent(): ConsentChoice {
  const value = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${consentCookie}=`))
    ?.split("=")[1];
  return value === "granted" || value === "denied" ? value : null;
}

function persistConsent(value: Exclude<ConsentChoice, null>) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${consentCookie}=${value}; Path=/; Max-Age=15552000; SameSite=Lax${secure}`;
}

export function AnalyticsConsentProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [consent, setConsent] = useState<ConsentChoice>(null);
  const [resolved, setResolved] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    const stored = readConsent();
    queueMicrotask(() => {
      setConsent(stored);
      setAnalyticsEnabled(stored === "granted");
      setResolved(true);
    });
    if (!posthog.__loaded) return;
    if (stored === "granted") {
      posthog.set_config({ persistence: "localStorage+cookie" });
      posthog.opt_in_capturing();
      capturePageView();
    } else {
      posthog.opt_out_capturing();
    }
  }, []);

  useEffect(() => {
    function open() {
      setAnalyticsEnabled(consent === "granted");
      setPreferencesOpen(true);
    }
    window.addEventListener("iproduce:open-consent", open);
    return () => window.removeEventListener("iproduce:open-consent", open);
  }, [consent]);

  function apply(value: Exclude<ConsentChoice, null>) {
    persistConsent(value);
    setConsent(value);
    setPreferencesOpen(false);
    if (posthog.__loaded) {
      if (value === "granted") {
        posthog.set_config({ persistence: "localStorage+cookie" });
        posthog.opt_in_capturing();
        capturePageView();
      } else {
        posthog.opt_out_capturing();
        posthog.reset();
        posthog.persistence?.clear();
        posthog.set_config({ persistence: "memory" });
      }
    }
  }

  return (
    <ConsentContext.Provider
      value={{
        consent,
        openPreferences: () => setPreferencesOpen(true),
      }}
    >
      {children}
      {resolved && consent === null && (
        <div className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-card-border bg-surface-container-lowest p-4 shadow-modal sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-primary">Your privacy choices</h2>
              <p className="mt-1 text-sm leading-5 text-on-surface-variant">
                We use optional analytics to understand clicks, conversions,
                and general activity locations. Essential authentication
                storage always remains enabled.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="min-h-9 px-3 text-sm"
                onClick={() => apply("denied")}
              >
                Reject
              </Button>
              <Button
                variant="outline"
                className="min-h-9 px-3 text-sm"
                onClick={() => setPreferencesOpen(true)}
              >
                Customize
              </Button>
              <Button
                className="min-h-9 px-3 text-sm"
                onClick={() => apply("granted")}
              >
                Accept analytics
              </Button>
            </div>
          </div>
        </div>
      )}
      {preferencesOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-inverse-surface/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-5 shadow-modal">
            <h2
              id="cookie-preferences-title"
              className="text-xl font-bold text-primary"
            >
              Cookie preferences
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              Choose which optional data the application may collect.
            </p>
            <div className="mt-5 space-y-3">
              <ConsentRow
                title="Essential"
                description="Required for sign-in, security, and core application functions."
                checked
                disabled
                onChange={() => undefined}
              />
              <ConsentRow
                title="Product analytics"
                description="Helps us understand page views, clicks, conversions, and aggregated locations."
                checked={analyticsEnabled}
                onChange={setAnalyticsEnabled}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              {consent !== null && (
                <Button
                  variant="outline"
                  className="min-h-10 px-4 text-sm"
                  onClick={() => setPreferencesOpen(false)}
                >
                  Cancel
                </Button>
              )}
              <Button
                className="min-h-10 px-4 text-sm"
                onClick={() => apply(analyticsEnabled ? "granted" : "denied")}
              >
                Save preferences
              </Button>
            </div>
          </div>
        </div>
      )}
    </ConsentContext.Provider>
  );
}

function ConsentRow({
  title,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 rounded-xl bg-surface-container-low p-3">
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-on-surface">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-on-surface-variant">
          {description}
        </span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 size-4 accent-primary"
      />
    </label>
  );
}

export function CookiePreferencesButton({ className = "" }: { className?: string }) {
  const context = useContext(ConsentContext);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (context) context.openPreferences();
        else window.dispatchEvent(new Event("iproduce:open-consent"));
      }}
    >
      Cookie preferences
    </button>
  );
}

export function PostHogIdentity() {
  const { user, isLoading } = useAuth();
  const context = useContext(ConsentContext);

  useEffect(() => {
    if (isLoading || context?.consent !== "granted" || !posthog.__loaded) return;
    if (user) posthog.identify(user.id, { role: user.role });
    else posthog.reset();
  }, [context?.consent, isLoading, user]);

  return null;
}
