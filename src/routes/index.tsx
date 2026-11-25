import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListingCard } from "@/components/app/ListingCard";
import { pageHead } from "@/components/app/head";
import { newestListings, popularCourses, search } from "@/lib/sample-queries";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => pageHead("Find your course books", "Search HKR courses and books, and find used course books from other students."),
  component: Home,
});

function Home() {
  useAppState(); // re-render on store changes
  const [q, setQ] = useState("");
  const [submitted, setSubmitted] = useState("");
  const results = search(submitted);

  return (
    <>
      {/* Wide green search band */}
      <section className="bg-primary">
        <div className="mx-auto max-w-5xl px-4 py-10 md:py-16">
          <h1 className="text-3xl text-primary-foreground md:text-4xl">Find your course books</h1>
          <p className="mt-2 text-primary-foreground">Used books from other HKR students. Meet on campus, pay in person.</p>
          <form
            role="search"
            className="mt-6 flex gap-2"
            onSubmit={(e) => { e.preventDefault(); setSubmitted(q); }}
          >
            <label htmlFor="q" className="sr-only">Search by course code, course name, book title or ISBN</label>
            <Input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Course code, title or ISBN" className="h-12 border-foreground/30 text-base" />
            <Button type="submit" size="lg" className="bg-foreground text-background hover:bg-primary-hover">
              <Search aria-hidden /> Search
            </Button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8">
        {submitted && (
          <section aria-live="polite">
            <h2 className="mb-3 text-xl">Results for “{submitted}”</h2>
            {results.courses.length + results.books.length === 0 && <p className="text-muted-foreground">No courses or books found.</p>}
            <ul className="grid gap-3 sm:grid-cols-2">
              {results.courses.map((c) => (
                <li key={c.code}><Link to="/courses/$code" params={{ code: c.code }} className="block rounded-md border bg-card p-4 shadow-card hover:border-primary-hover"><span className="font-bold">{c.code}</span> · {c.name}</Link></li>
              ))}
              {results.books.map((b) => (
                <li key={b.id}><Link to="/books/$bookId" params={{ bookId: b.id }} className="block rounded-md border bg-card p-4 shadow-card hover:border-primary-hover"><span className="font-bold">{b.title}</span><span className="block text-sm text-muted-foreground">{b.authors}</span></Link></li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h2 className="mb-3 text-xl">Popular courses</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popularCourses().map(({ course, count }) => (
              <li key={course.code}>
                <Link to="/courses/$code" params={{ code: course.code }} className="block rounded-md border bg-card p-4 shadow-card hover:border-primary-hover">
                  <span className="text-sm font-bold text-link">{course.code}</span>
                  <span className="block font-semibold">{course.name}</span>
                  <span className="text-sm text-muted-foreground">{count} active listing{count === 1 ? "" : "s"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-xl">Newest listings</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {newestListings().map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </section>
      </div>
    </>
  );
}
