/**
 * Route template: Next.js re-mounts it on every navigation, so the short page
 * fade (opacity only, `fill-mode: backwards`; see globals.css .page-enter)
 * replays per route without remounting the shell.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
