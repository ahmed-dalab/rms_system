import { ChefHat } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { UserChip } from "@/components/layout/user-chip";
import { CurrencyProvider } from "@/components/layout/currency-provider";
import { WaiterNav } from "@/components/waiter/waiter-nav.client";
import { requireRole } from "@/server/auth/guards";
import { getSettings } from "@/server/db/repositories/settings.repository";

type WaiterAppLayoutProps = {
  children: React.ReactNode;
};

export async function WaiterAppLayout({ children }: WaiterAppLayoutProps) {
  const user = await requireRole("waiter");
  const settings = await getSettings();

  return (
    <CurrencyProvider currency={settings.currencyCode}>
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card print:hidden">
        <div className="mx-auto flex h-[55px] max-w-[100rem] items-center gap-3 px-3 sm:gap-6 sm:px-6">
          <div className="hidden items-center gap-2 text-lg font-bold tracking-tight min-[390px]:flex">
            <ChefHat className="size-7 text-brand" aria-hidden />
            <span className="hidden sm:inline">RMS</span>
          </div>
          <span className="hidden h-6 w-px bg-border sm:block" aria-hidden />
          <WaiterNav />
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <UserChip user={user} className="hidden min-[360px]:flex" />
            <LogoutButton variant="ghost" className="size-11 px-0 text-muted-foreground [&_span]:hidden" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[100rem]">{children}</main>
    </div>
    </CurrencyProvider>
  );
}

export function WaiterAppLayoutFallback({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="h-14 border-b border-border bg-card" />
      <main className="mx-auto max-w-[100rem]">{children}</main>
    </div>
  );
}