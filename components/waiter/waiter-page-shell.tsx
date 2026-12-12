import { PageShell } from "@/components/layout/page-shell";
import { APP_MAIN_PADDING_CLASS } from "@/lib/constants/layout";
import { cn } from "@/lib/utils";

type WaiterPageShellProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

export function WaiterPageShell({
  title,
  description,
  actions,
  children,
}: WaiterPageShellProps) {
  return (
    <div className={cn("w-full", APP_MAIN_PADDING_CLASS)}>
      <PageShell
        title={title}
        description={description}
        actions={actions}
      >
        {children}
      </PageShell>
    </div>
  );
}
