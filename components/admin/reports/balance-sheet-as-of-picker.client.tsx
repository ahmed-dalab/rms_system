"use client";

import { useRouter } from "next/navigation";

import { Label } from "@/components/ui/label";

type BalanceSheetAsOfPickerProps = {
  current: string;
};

export function BalanceSheetAsOfPicker({ current }: BalanceSheetAsOfPickerProps) {
  const router = useRouter();

  return (
      <div className="flex items-center gap-2">
        <Label htmlFor="balance-sheet-as-of" className="text-sm text-muted-foreground">
          As of
        </Label>
        <input
          id="balance-sheet-as-of"
          key={current}
          type="date"
          defaultValue={current}
          className="h-10 rounded-md border border-input bg-card px-3 text-sm shadow-xs focus-visible:outline-ring"
          onChange={(event) => {
            const value = event.target.value;
            if (!value) {
              return;
            }
            router.push(`/admin/reports/balance-sheet?asOf=${value}`);
          }}
        />
      </div>
  );
}