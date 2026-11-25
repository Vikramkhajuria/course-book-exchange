import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms", "Rules for using Course Book Swap."),
  component: () => (
    <Page title="Terms">
      <ol className="max-w-2xl list-decimal space-y-3 pl-5">
        <li>Only students at Högskolan Kristianstad may use the app.</li>
        <li>List only books you own, and describe their condition honestly.</li>
        <li>No payments happen in the app. You agree on payment when you meet.</li>
        <li>Meet in public places on or near campus.</li>
        <li>Be respectful. Report listings or profiles that break these rules.</li>
        <li>This is a student prototype, provided as is. Made by students. Not an official HKR service.</li>
      </ol>
    </Page>
  ),
});
