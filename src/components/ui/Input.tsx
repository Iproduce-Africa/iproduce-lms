"use client";

import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/icons";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  labelAction?: ReactNode;
  leadingIcon?: ReactNode;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    labelAction,
    leadingIcon,
    error,
    className,
    id: idProp,
    type = "text",
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-on-surface">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-outline">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          type={type}
          className={cn(
            "h-12 w-full rounded-lg bg-input-fill px-4 text-base text-on-surface",
            "placeholder:text-outline",
            "border-2 border-transparent transition-colors",
            "focus:border-secondary focus:bg-surface-container-lowest focus:outline-none",
            !!leadingIcon && "pl-11",
            !!error && "border-error",
            className,
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  labelAction?: ReactNode;
  error?: string;
}

export function PasswordField({
  label,
  labelAction,
  error,
  className,
  id: idProp,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const id = idProp ?? generatedId;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-on-surface">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-outline">
          <LockIcon className="size-5" />
        </span>
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={cn(
            "h-12 w-full rounded-lg bg-input-fill py-0 pl-11 pr-11 text-base text-on-surface",
            "placeholder:text-outline",
            "border-2 border-transparent transition-colors",
            "focus:border-secondary focus:bg-surface-container-lowest focus:outline-none",
            !!error && "border-error",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface-variant"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? (
            <EyeOffIcon className="size-5" />
          ) : (
            <EyeIcon className="size-5" />
          )}
        </button>
      </div>
      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
