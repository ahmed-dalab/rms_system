import { jsonData, withApiHandler } from "@/server/api/handler";
import { requireApiAdmin } from "@/server/api/guards";
import { getBalanceSheet } from "@/server/db/repositories/balance-sheet.repository";
import { parseBalanceSheetAsOf } from "@/validations/balance-sheet.schema";

export async function GET(request: Request) {
  return withApiHandler(async () => {
    await requireApiAdmin();
    const asOfParam = new URL(request.url).searchParams.get("asOf") ?? undefined;
    const asOfDate = parseBalanceSheetAsOf(asOfParam);
    const report = await getBalanceSheet(asOfDate);
    return jsonData(report);
  });
}