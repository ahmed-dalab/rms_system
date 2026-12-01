import { describe, expect, it } from "vitest";

import {
  NEXT_ORDER_STATUS,
  ORDER_STATUS_LABEL,
  isOrderClosed,
  isValidOrderStatusTransition,
} from "@/lib/constants/order-flow";
import { updateOrderStatusSchema } from "@/validations/order.schema";

describe("order status flow", () => {
  it("maps open statuses to paid", () => {
    expect(NEXT_ORDER_STATUS.pending).toBe("paid");
    expect(NEXT_ORDER_STATUS.preparing).toBe("paid");
    expect(NEXT_ORDER_STATUS.served).toBe("paid");
  });

  it("labels paid as Completed for staff UI", () => {
    expect(ORDER_STATUS_LABEL.paid).toBe("Completed");
    expect(ORDER_STATUS_LABEL.pending).toBe("Pending");
  });

  it("treats paid and cancelled as closed", () => {
    expect(isOrderClosed("paid")).toBe(true);
    expect(isOrderClosed("cancelled")).toBe(true);
    expect(isOrderClosed("pending")).toBe(false);
  });

  it("allows pending → paid and pending → cancelled", () => {
    expect(isValidOrderStatusTransition("pending", "paid")).toBe(true);
    expect(isValidOrderStatusTransition("pending", "cancelled")).toBe(true);
    expect(isValidOrderStatusTransition("pending", "pending")).toBe(false);
  });

  it("rejects changes from closed orders", () => {
    expect(isValidOrderStatusTransition("paid", "pending")).toBe(false);
    expect(isValidOrderStatusTransition("cancelled", "paid")).toBe(false);
  });

  it("rejects arbitrary status jumps", () => {
    expect(isValidOrderStatusTransition("pending", "served")).toBe(false);
    expect(isValidOrderStatusTransition("pending", "preparing")).toBe(false);
  });
});

describe("updateOrderStatusSchema", () => {
  it("accepts valid status updates", () => {
    const result = updateOrderStatusSchema.safeParse({
      id: "507f1f77bcf86cd799439011",
      status: "paid",
    });
    expect(result.success).toBe(true);
  });

  it("rejects unknown status values", () => {
    const result = updateOrderStatusSchema.safeParse({
      id: "507f1f77bcf86cd799439011",
      status: "shipped",
    });
    expect(result.success).toBe(false);
  });
});