/** Smoothly scrolls a newly created item into view if it's outside the visible area. */
export function scrollElementIntoView(elementId: string) {
  if (typeof document === "undefined") return;
  const element = document.getElementById(elementId);
  element?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
