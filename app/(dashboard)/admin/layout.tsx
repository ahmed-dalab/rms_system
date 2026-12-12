import { Suspense } from "react";

import {
  AdminAppLayout,
  AdminAppLayoutFallback,
} from "@/components/admin/admin-app-layout";

export default function AdminSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminAppLayoutFallback>{children}</AdminAppLayoutFallback>}>
      <AdminAppLayout>{children}</AdminAppLayout>
    </Suspense>
  );
}
