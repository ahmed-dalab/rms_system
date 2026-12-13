import { Suspense } from "react";

import {
  WaiterAppLayout,
  WaiterAppLayoutFallback,
} from "@/components/waiter/waiter-app-layout";

export default function WaiterSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<WaiterAppLayoutFallback>{children}</WaiterAppLayoutFallback>}>
      <WaiterAppLayout>{children}</WaiterAppLayout>
    </Suspense>
  );
}
