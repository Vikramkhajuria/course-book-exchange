import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { ListingCard } from "@/components/app/ListingCard";
import { pageHead } from "@/components/app/head";
import { getBook, getCourse, listingsForBook } from "@/lib/sample-queries";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/books/$bookId")({
  loader: ({ params }) => {
    const book = getBook(params.bookId);
    if (!book) throw notFound();
    return { book };
  },
  head: ({ loaderData }) =>
    loaderData ? pageHead(loaderData.book.title, `All student listings for ${loaderData.book.title}.`) : pageHead("Book", "Book not found."),
  component: BookPage,
});

/** All listings for this book, across every course that uses it. */
function BookPage() {
  useAppState(); // re-render on store changes
  const { book } = Route.useLoaderData();
  const list = listingsForBook(book.id);
  return (
    <Page title={book.title}>
      <p className="-mt-4 text-muted-foreground">{[book.authors, book.edition && `${book.edition} edition`, book.isbn && `ISBN ${book.isbn}`].filter(Boolean).join(" · ")}</p>
      <p className="mt-2 mb-6 text-sm">
        Used in:{" "}
        {book.courseCodes.map((c, i) => (
          <span key={c}>{i > 0 && ", "}<Link to="/courses/$code" params={{ code: c }} className="text-link">{c} {getCourse(c)?.name}</Link></span>
        ))}
      </p>
      <h2 className="mb-3 text-xl">{list.length} listing{list.length === 1 ? "" : "s"}</h2>
      {list.length === 0 ? <p className="text-muted-foreground">No one is selling this book right now.</p> : (
        <div className="grid gap-3 sm:grid-cols-2">{list.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
      )}
    </Page>
  );
}
