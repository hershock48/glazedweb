import { notFound } from "next/navigation";

// Catches every address that matches no other route and hands it to
// ../not-found.jsx. A catch-all has the lowest priority in the router, so
// real pages, /api, the files in public/ and robots/sitemap all win over it.
// Why this file has to exist is written at the top of ../not-found.jsx.

// The title is set here as well as in not-found.jsx, and it has to be. With
// it only there, the server sent "Page not found" and the browser tab then
// flipped back to the homepage's title a moment after load, because this
// route's own metadata (inherited from the layout) arrived second and won.
// Seen in a production build on 2026-12-23. Keep both blocks the same.
export const metadata = {
  title: "Page not found | Glazed Web",
  description: "That page does not exist on glazedweb.com. The homepage, the menu and recent work are one click away.",
};

export default function Missing() {
  notFound();
}
