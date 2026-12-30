import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { motion } from "motion/react";

import { Image } from "#/components/image/image";
import { GlowingImgBorder } from "#/components/layout/glowing-img-border";
import { SnackRating } from "#/components/snacks/snack-rating";
import { Badge } from "#/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { DEFAULT_PRIMARY_COLOR } from "#/features/shared/value-objects/primary-color";

type Props = {
  name: string;
  description: string | null;
  slug: string;
  rating: number;
  ratingCount: number;
  primaryColor: string | null;
  type: string;
  layout: "1col" | "2col";
  lazy?: boolean;
  images: {
    id: string;
    url: string;
    storageKey: string;
    sortOrder: number;
    type: "thumbnail" | "default";
  }[];
};

export function SnacksListItem({
  name,
  description,
  slug,
  rating,
  ratingCount,
  primaryColor,
  type,
  layout,
  lazy,
  images,
}: Props) {
  const thumbnail = images.find((image) => image.type === "thumbnail");
  const mainImage = images.find((image) => image.type === "default") ?? images[0];
  const isOneColumnLayout = layout === "1col";

  return (
    <motion.li
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="w-full"
    >
      <Link
        to="/produkt/$slug"
        params={{ slug }}
        className="group relative block h-full overflow-hidden rounded-3xl p-0.75 sm:rounded-4xl"
      >
        <GlowingImgBorder color={primaryColor} />
        <Card
          className={cn(
            "relative flex h-full flex-row items-stretch gap-2 overflow-hidden rounded-3xl p-0 backdrop-blur-3xl transition-all duration-500 ease-out group-hover:bg-card/85 group-hover:shadow-lg sm:gap-1 sm:rounded-4xl",
            isOneColumnLayout && "sm:gap-4",
          )}
        >
          <Image
            lazy={lazy}
            placeholderSrc={thumbnail?.url}
            src={mainImage?.url}
            alt={name}
            backgroundColor={primaryColor ?? DEFAULT_PRIMARY_COLOR}
            containerClassName={cn(
              "aspect-4/5 w-28 shrink-0 overflow-hidden rounded-xl p-1 sm:w-32 lg:w-40",
              isOneColumnLayout && "lg:w-48",
            )}
            className="h-full w-full rounded-xl object-cover sm:rounded-3xl"
          />

          <div
            className={cn(
              "relative z-10 flex min-w-0 flex-1 flex-col justify-between gap-2 py-2.5 pr-3 sm:gap-(--card-spacing) sm:px-3 sm:py-(--card-spacing)",
              isOneColumnLayout && "lg:pr-6",
            )}
          >
            <CardHeader className="gap-1.5 p-0 sm:gap-2">
              <CardAction>
                <Badge variant="outline">{type}</Badge>
              </CardAction>
              <CardTitle
                className={cn(
                  "line-clamp-2 pr-8 text-xs leading-tight text-balance sm:pr-6 sm:text-base",
                  isOneColumnLayout && "sm:text-xl",
                )}
              >
                {name}
              </CardTitle>
              <CardDescription
                className={cn(
                  "line-clamp-2 text-xs leading-snug text-pretty sm:line-clamp-3 sm:text-sm sm:leading-normal",
                  isOneColumnLayout && "max-w-[40ch] sm:text-base",
                )}
              >
                {description ?? "Ten produkt nie ma jeszcze opisu."}
              </CardDescription>
            </CardHeader>
            <CardFooter className="mt-auto p-0">
              <div className="sm:hidden">
                <SnackRating rating={rating} withText ratingCount={ratingCount} size="sm" />
              </div>
              <div className="hidden sm:block">
                <SnackRating
                  rating={rating}
                  withText
                  ratingCount={ratingCount}
                  size={isOneColumnLayout ? "lg" : "md"}
                />
              </div>
            </CardFooter>
          </div>
        </Card>
      </Link>
    </motion.li>
  );
}
