import { ChefHat } from "lucide-react";

type AuthPanelProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function AuthPanel({ title, description, children }: AuthPanelProps) {
  return (
    <div className="w-full max-w-[25rem]">
      <div className="mb-12 flex items-center gap-2.5 text-2xl font-bold tracking-tight lg:hidden">
        <ChefHat aria-hidden className="size-9 text-brand" /> RMS
      </div>
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{title}</h1>
        {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}