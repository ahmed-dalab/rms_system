import { ChefHat } from "lucide-react";
import { ServiceIllustration } from "@/components/auth/service-illustration";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-svh w-full bg-card lg:grid-cols-2 lg:p-4">
      <div className="hidden flex-col justify-between gap-8 overflow-hidden rounded-3xl bg-sidebar py-10 text-orange-50 lg:flex">
        <div className="flex items-center gap-3 px-[8%] text-2xl font-bold tracking-tight">
          <ChefHat className="size-9 text-brand" aria-hidden />
          RMS
        </div>
        <div className="mx-auto w-full max-w-[min(50rem,75svh)]">
          <ServiceIllustration />
        </div>
        <div className="px-[8%]">
          <p className="font-serif text-[clamp(2.5rem,4vw,4.5rem)] leading-tight tracking-tight">
            Ready for <em>service.</em>
          </p>
          <p className="mt-3 leading-relaxed text-sidebar-muted">
            Manage your menu, tables and orders in one place.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-12 lg:px-10">
        {children}
      </div>
    </main>
  );
}