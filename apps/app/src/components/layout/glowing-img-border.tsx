import { cn } from "cn";
import { useInView } from "react-intersection-observer";

type Props = {
  imgSrc: string;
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

export function GlowingImgBorder({ imgSrc, children, borderSize }: Props) {
  const { ref, inView } = useInView({
    rootMargin: "100px",
    threshold: 0,
  });

  if (children) {
    return (
      <div
        ref={ref}
        className={cn(
          SIZE_CLASSES[borderSize ?? "md"],
          "group relative h-full w-full overflow-hidden rounded-3xl",
        )}
      >
        <GlowingImgBorder imgSrc={imgSrc} borderSize={borderSize} />
        {children}
      </div>
    );
  }

  return (
    <>
      <div ref={ref} />
      {inView && (
        <img
          className="pointer-events-none absolute inset-0 top-1/2 left-1/2 -z-10 h-full w-full -translate-x-1/2 -translate-y-1/2 scale-200 animate-border-glow object-cover opacity-5 blur-[6px] contrast-500 saturate-150 transition-opacity duration-500 ease-out select-none paused group-hover:animate-border-glow group-hover:opacity-15 group-hover:running group-focus:animate-border-glow group-focus:opacity-15 group-focus:running dark:opacity-10 dark:group-hover:opacity-25 dark:group-focus:opacity-25"
          src={imgSrc}
          alt=""
          aria-hidden="true"
        />
      )}
    </>
  );
}
