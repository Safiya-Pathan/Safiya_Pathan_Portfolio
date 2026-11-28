// The studio tour is driven by scrolling through the `.track` element only;
// the website sections after it scroll normally.
export function trackMax() {
  const t = document.querySelector('.track');
  return t ? Math.max(1, t.offsetHeight - window.innerHeight) : 1;
}

export function tourProgress() {
  return Math.min(1, Math.max(0, window.scrollY / trackMax()));
}
