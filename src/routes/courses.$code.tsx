import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";
import { booksForCourse, getCourse, listingsForBook, listingsForCourse } from "@/lib/sample-queries";
import { useAppState } from "@/lib/store";
import { bookMeta } from "@/lib/format";

export const Route = createFileRoute("/courses/$code")({
  loader: ({ params }) => {
    const course = getCourse(params.code);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) =>
    loaderData ? pageHead(`${loaderData.course.code} ${loaderData.course.name}`, `Used books for ${loaderData.course.name} at HKR.`) : pageHead("Course", "Course not found."),
  component: CoursePage,
});

function CoursePage() {
  useAppState(); // re-render on store changes
  const { course } = Route.useLoaderData();
  const books = booksForCourse(course.code);
  const total = listingsForCourse(course.code).length;
  return (
    <Page title={course.name}>
      <p className="-mt-4 mb-6 text-muted-foreground">
        <span className="font-bold text-foreground">{course.code}</span> · {course.credits} credits · {total} active listing{total === 1 ? "" : "s"}
      </p>
      <h2 className="mb-3 text-xl">Books for this course</h2>
      <ul className="space-y-3">
        {books.map((b) => {
          const n = listingsForBook(b.id).length;
          return (
            <li key={b.id}>
              <Link to="/books/$bookId" params={{ bookId: b.id }} className="flex items-center justify-between gap-4 rounded-md border bg-card p-4 shadow-card hover:border-primary-hover">
                <span><span className="block font-semibold">{b.title}</span><span className="text-sm text-muted-foreground">{bookMeta(b.authors, b.edition)}</span></span>
                <span className="shrink-0 rounded-sm bg-muted px-2 py-1 text-sm font-semibold">{n} listing{n === 1 ? "" : "s"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
