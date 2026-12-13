import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export type ManagerResult = { ok: boolean; message: string; categoryCode?: string };
export type ManagerAction = (prev: ManagerResult, data: FormData) => Promise<ManagerResult>;

export function useManagerAction(
  action: ManagerAction,
  onSuccess: (result: ManagerResult) => void,
) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function submit(data: FormData) {
    if (pending) return;
    setError("");
    startTransition(async () => {
      let result: ManagerResult;
      try {
        result = await action({ ok: false, message: error }, data);
      } catch {
        setError("Could not reach the server. Check your connection and try again.");
        return;
      }
      if (!result.ok) {
        setError(result.message || "Something went wrong. Please try again.");
        return;
      }
      onSuccess(result);
      router.refresh();
    });
  }

  return { pending, error, submit, clearError: () => setError("") };
}
