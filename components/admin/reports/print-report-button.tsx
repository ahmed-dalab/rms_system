"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintReportButton() {
  return (
    <Button variant="outline" type="button" onClick={() => window.print()}>
      <Printer /> Print
    </Button>
  );
}
