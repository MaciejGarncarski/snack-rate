import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { CandyIcon, InfoIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useInView } from "react-intersection-observer";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "#/components/ui/empty";
import { SnacksListItem } from "#/features/catalogue/components/snacks-list-item";
import { listSnacksQueryOptions } from "#/features/catalogue/queries/list-snacks.query-options";
import { cn } from "#/lib/utils";
import type { SortBy } from "#/schemas/catalogue";

export function SnacksList({
  category,
  sortBy,
  layout = "2col",
}: {
  category?: string | null;
  sortBy?: SortBy | null;
  layout?: "1col" | "2col";
}) {
  const { data, hasNextPage, fetchNextPage, isFetching } = useSuspenseInfiniteQuery(
    listSnacksQueryOptions({ typeSlug: category ?? undefined, sortBy: sortBy ?? undefined }),
  );

  const { ref } = useInView({
    rootMargin: "200px",
    threshold: 0,
    onChange: (inView) => {
      if (inView && hasNextPage) {
        fetchNextPage();
      }
    },
  });

  const isEmpty = data.pages[0].items.length === 0;

  if (isEmpty) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex w-full items-center justify-center"
      >
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CandyIcon />
            </EmptyMedia>
            <EmptyTitle>Brak dostępnych przekąsek</EmptyTitle>
            <EmptyDescription>Brak przekąsek w tej kategorii.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </motion.div>
    );
  }

  return (
    <div>
      <AnimatePresence mode="popLayout">
        <motion.ul
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08 } },
          }}
          className={cn(
            "mx-auto flex flex-col gap-8 sm:gap-10 lg:gap-12",
            layout === "2col" && "md:grid md:grid-cols-2",
            layout === "1col" && "md:max-w-208",
          )}
        >
          {data.pages
            .flatMap((page) => page.items)
            .map((snack, idx) => (
              <SnacksListItem
                lazy={idx > 1}
                key={snack.slug}
                name={snack.name}
                layout={layout}
                description={snack.description}
                slug={snack.slug}
                rating={snack.rating.avg}
                ratingCount={snack.rating.count}
                primaryColor={snack.primaryColor}
                type={snack.type.name}
                images={snack.images}
              />
            ))}
        </motion.ul>
      </AnimatePresence>
      {!hasNextPage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-20 flex w-full items-center justify-center"
        >
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <InfoIcon />
              </EmptyMedia>
              <EmptyTitle>To koniec listy!</EmptyTitle>
              <EmptyDescription>Nie ma wiecej przekąsek do wyświetlenia.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </motion.div>
      )}
      {hasNextPage && (
        <div className="mt-40 h-4 w-full">
          {!isFetching && <div ref={ref} className="h-4 w-full"></div>}
        </div>
      )}
    </div>
  );
}
