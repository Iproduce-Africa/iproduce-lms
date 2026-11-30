"use client";

import type { MouseEvent, ReactNode } from "react";
import { CartIcon, HeartIcon } from "@/components/icons/learner";
import { useAuth } from "@/lib/auth/auth-context";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

interface CourseActionButtonsProps {
  courseId: string;
  size?: "sm" | "md";
  className?: string;
}

function CourseCardActionButton({
  label,
  onClick,
  className,
  children,
  ariaLabel,
  pressed,
  tooltipAlign = "center",
}: {
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  children: ReactNode;
  ariaLabel: string;
  pressed?: boolean;
  tooltipAlign?: "start" | "center" | "end";
}) {
  return (
    <div className="group/action relative">
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex cursor-pointer items-center justify-center rounded-full bg-surface-container-lowest shadow-card transition-colors",
          className,
        )}
        aria-label={ariaLabel}
        aria-pressed={pressed}
      >
        {children}
      </button>
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute top-[calc(100%+0.5rem)] z-30 whitespace-nowrap rounded-lg bg-inverse-surface px-2.5 py-1.5 text-xs font-medium text-inverse-on-surface opacity-0 shadow-card transition-opacity duration-200 group-focus-within/action:opacity-100 [@media(hover:hover)]:group-hover/action:opacity-100",
          tooltipAlign === "start" && "left-0",
          tooltipAlign === "center" && "left-1/2 -translate-x-1/2",
          tooltipAlign === "end" && "right-0",
        )}
      >
        {label}
      </span>
    </div>
  );
}

export function CourseActionButtons({
  courseId,
  size = "md",
  className,
}: CourseActionButtonsProps) {
  const { user } = useAuth();
  const { isFavorite, isInCart, toggleFavorite, addToCart, getListing } =
    useLearnerLibrary();
  const saved = isFavorite(courseId);
  const inCart = isInCart(courseId);
  const isFree = getListing(courseId)?.free === true;

  const buttonSize = size === "sm" ? "size-10" : "size-9";
  const iconSize = size === "sm" ? "size-4" : "size-4";

  // Guests can't save favorites — hide the control until they sign in.
  const showFavorite = Boolean(user);
  const showCart = !isFree;

  if (!showFavorite && !showCart) return null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showFavorite ? (
        <CourseCardActionButton
          label={saved ? "Remove from favorites" : "Add to favorites"}
          ariaLabel={saved ? "Remove from favorites" : "Add to favorites"}
          pressed={saved}
          tooltipAlign="end"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleFavorite(courseId);
          }}
          className={cn(buttonSize, saved && "text-error")}
        >
          <HeartIcon
            filled={saved}
            className={cn(
              iconSize,
              saved ? "text-error" : "text-on-surface-variant",
            )}
          />
        </CourseCardActionButton>
      ) : null}
      {showCart ? (
        <CourseCardActionButton
          label={inCart ? "Already in cart" : "Add to cart"}
          ariaLabel={inCart ? "Already in cart" : "Add to cart"}
          pressed={inCart}
          tooltipAlign="end"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!user) return;
            if (!inCart) addToCart(courseId);
          }}
          className={cn(buttonSize, inCart && "ring-2 ring-secondary")}
        >
          <CartIcon
            className={cn(
              iconSize,
              inCart ? "text-secondary" : "text-on-surface-variant",
            )}
          />
        </CourseCardActionButton>
      ) : null}
    </div>
  );
}
