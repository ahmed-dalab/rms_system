type AuthPanelProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function AuthPanel({ title, description, children }: AuthPanelProps) {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8 lg:hidden">
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
          R
        </div>
      </div>
      <div className="rounded-2xl border border-border/70 bg-card p-8 shadow-lg shadow-black/[0.04]">
        <div className="mb-6 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {children}
      </div>
    </div>
  );
}