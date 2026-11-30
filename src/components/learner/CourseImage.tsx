import Image from "next/image";
import { cn } from "@/lib/cn";

interface CourseImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
}

export function CourseImage({
  src,
  alt,
  className,
  imageClassName,
  priority = false,
  sizes = "(max-width: 640px) calc(100vw - 2rem), (max-width: 1024px) 50vw, 400px",
}: CourseImageProps) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className={cn("object-cover", imageClassName)}
        // Always set loading explicitly — Next LCP warnings look for the
        // attribute on above-the-fold catalog/dashboard images.
        {...(priority
          ? {
              priority: true as const,
              loading: "eager" as const,
              fetchPriority: "high" as const,
            }
          : {
              loading: "lazy" as const,
              fetchPriority: "auto" as const,
            })}
      />
    </div>
  );
}
