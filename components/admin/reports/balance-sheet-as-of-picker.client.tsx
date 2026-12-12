"use client";

import { useRouter } from "next/navigation";

import { Label } from "@/components/ui/label";

type BalanceSheetAsOfPickerProps = {
  current: string;
};

export function BalanceSheetAsOfPicker({ current }: BalanceSheetAsOfPickerProps) {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1.5">
        <Label htmlFor="balance-sheet-as-of" className="text-xs">
          As of
        </Label>
        <input
          id="balance-sheet-as-of"
          type="date"
          defaultValue={current}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm"
          onChange={(event) => {
            const value = event.target.value;
            if (!value) {
              return;
            }
            router.push(`/admin/reports/balance-sheet?asOf=${value}`);
          }}
        />
      </div>
    </div>
  );
}