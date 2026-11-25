/** Builds per-page head metadata. */
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} · Course Book Swap` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · Course Book Swap` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
