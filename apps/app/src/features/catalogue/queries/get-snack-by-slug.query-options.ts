import { queryOptions } from "@tanstack/react-query";

import { client } from "#/orpc/client";

export const getSnackBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["snack", slug],
    queryFn: () => {
      return client.snacks.getBySlug({ slug });
    },
    // SAFETY: the route loader throws notFound() when the query returns null,
    // so every suspense consumer of this query receives a non-null snack.
    select: (data) => data!,
  });
