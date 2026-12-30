import { cn } from "cn";

import { DEFAULT_PRIMARY_COLOR } from "#/features/shared/value-objects/primary-color";

type Props = {
  /** Detected dominant color of the snack's main image; gray until detected. */
  color?: string | null;
  borderSize?: "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
  children?: React.ReactNode;
};

const SIZE_CLASSES: Record<NonNullable<Props["borderSize"]>, string> = {
  xs: "p-0.5",
  sm: "p-1",
  md: "p-1.5",
  lg: "p-2",
  xl: "p-3",
  xxl: "p-4",
};

/**
 * Colored glow behind (or border around) the content, tinted with the
 * snack's detected dominant color. Replaces the old approach of rendering a
 * second, blurred copy of the image: a solid color is far cheaper to paint.
 */
export function GlowingImgBorder({ color, children, borderSize }: Props) {
  const resolvedColor = color ?? DEFAULT_PRIMARY_COLOR;

  if (!children) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 scale-105 rounded-3xl opacity-15 blur-2xl transition-opacity duration-500 ease-out select-none group-hover:opacity-30 group-focus:opacity-30 dark:opacity-25 dark:group-hover:opacity-45 dark:group-focus:opacity-45"
        style={{ backgroundColor: resolvedColor }}
      />
    );
  }

  return (
    <div
      className={cn(SIZE_CLASSES[borderSize ?? "md"], "group relative h-full w-full rounded-3xl")}
      style={{ backgroundColor: resolvedColor }}
    >
      {children}
    </div>
  );
}
