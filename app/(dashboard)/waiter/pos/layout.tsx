/** Keep table, search and review controls on screen while the menu scrolls. */
export default function PosLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden">
      {children}
    </div>
  );
}
