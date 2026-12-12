import { UtensilsCrossed } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(234,88,12,0.22),transparent_55%)]" />
        <div className="relative">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/30">
            R
          </div>
          <p className="mt-8 text-3xl font-semibold leading-tight tracking-tight">
            Run your restaurant floor with confidence.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-sidebar-muted">
            One system for admins and waiters — menu, tables, POS, and live
            orders without the clutter.
          </p>
        </div>
        <ul className="relative space-y-3 text-sm text-sidebar-muted">
          <li className="flex items-center gap-2">
            <UtensilsCrossed className="size-4 text-primary" />
            Real-time order flow from table to completion
          </li>
          <li className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary" />
            Role-based admin and waiter portals
          </li>
        </ul>
      </div>
      <div className="flex items-center justify-center bg-background px-4 py-12 lg:px-10">
        {children}
      </div>
    </div>
  );
}