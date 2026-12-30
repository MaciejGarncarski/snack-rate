import { ImageOffIcon } from "lucide-react";
import { useCallback, useState, type ImgHTMLAttributes } from "react";

import { ImageBlur } from "#/components/image/image-blur";
import { cn } from "#/lib/utils";
import { hasImageLoaded, markImageLoaded } from "#/stores/image-load-store";

function DefaultError() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded bg-muted text-muted-foreground">
      <ImageOffIcon />
    </div>
  );
}

function DefaultFallback() {
  return <div className="h-full w-full animate-pulse rounded-lg bg-muted" />;
}

type Status = "loading" | "loaded" | "error";

/**
 * Settles the loaded state once the first frame is decoded. Falls back to an
 * immediate reveal when `decode()` is unavailable (e.g. jsdom).
 */
function revealAfterDecode(img: HTMLImageElement, reveal: () => void): void {
  try {
    img.decode().then(reveal, reveal);
  } catch {
    reveal();
  }
}

export interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  containerClassName?: string;
  lazy?: boolean;
  skeleton?: boolean;
  blurBackground?: boolean;
  /** Solid color painted behind the image until/if it loads (cheap alternative to blurBackground). */
  backgroundColor?: string;
  placeholderSrc?: string;
}

function ImageInner({
  src,
  alt = "",
  fallbackComponent = <DefaultFallback />,
  errorComponent = <DefaultError />,
  className,
  containerClassName,
  lazy = true,
  skeleton = true,
  blurBackground = false,
  backgroundColor,
  placeholderSrc,
  width,
  height,
  onLoad,
  onError,
  ...imgProps
}: ImageProps) {
  const [status, setStatus] = useState<Status>(() =>
    src && hasImageLoaded(src) ? "loaded" : "loading",
  );

  const handleRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img?.complete) {
        return;
      }

      if (img.naturalWidth > 0) {
        if (src) {
          markImageLoaded(src);
        }
        revealAfterDecode(img, () => {
          setStatus((current) => (current === "error" ? current : "loaded"));
        });
      } else {
        setStatus("error");
      }
    },
    [src],
  );

  const aspectRatio = width && height ? `${Number(width)}/${Number(height)}` : undefined;
  // The placeholder/skeleton only shows while the image has no decoded frame to
  // paint. The image itself is always visible, so the browser paints it as soon
  // as it is ready — no blur lingering until hydration, decode or a crossfade.
  const showUnderlay = status !== "error" && status !== "loaded";

  return (
    <div className={cn("relative overflow-hidden", containerClassName)} style={{ aspectRatio }}>
      {placeholderSrc && showUnderlay && (
        <img
          src={placeholderSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover blur-xs"
          loading="eager"
          decoding="async"
          fetchPriority="low"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}

      {skeleton && !placeholderSrc && showUnderlay && (
        <div className="absolute inset-0">{fallbackComponent}</div>
      )}

      {status === "error" && errorComponent}

      {src && status !== "error" && (
        <>
          {backgroundColor && (
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-30"
              style={{ backgroundColor }}
            />
          )}
          {blurBackground && status === "loaded" && <ImageBlur src={src} />}

          <img
            {...imgProps}
            ref={handleRef}
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={lazy ? "lazy" : "eager"}
            decoding="async"
            fetchPriority="auto"
            className={cn("relative z-10 block", className)}
            onLoad={(event) => {
              const img = event.currentTarget;

              if (src) {
                markImageLoaded(src);
              }
              revealAfterDecode(img, () => {
                setStatus((current) => (current === "error" ? current : "loaded"));
              });
              onLoad?.(event);
            }}
            onError={(event) => {
              setStatus("error");
              onError?.(event);
            }}
          />
        </>
      )}
    </div>
  );
}

export function Image(props: ImageProps) {
  return <ImageInner key={props.src} {...props} />;
}
