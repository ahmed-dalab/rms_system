import type { ReceiptBranding } from "@/types/receipt-branding";
import { EMPTY_RECEIPT_BRANDING } from "@/types/receipt-branding";

type ReceiptDocFields = {
  receiptRestaurantName?: string | null;
  receiptAddressLine1?: string | null;
  receiptAddressLine2?: string | null;
  receiptPhone?: string | null;
  receiptWebsite?: string | null;
  receiptFooterMessage?: string | null;
};

export function receiptBrandingFromDoc(doc?: ReceiptDocFields | null): ReceiptBranding {
  if (!doc) {
    return { ...EMPTY_RECEIPT_BRANDING };
  }
  return {
    restaurantName: doc.receiptRestaurantName?.trim() ?? "",
    addressLine1: doc.receiptAddressLine1?.trim() ?? "",
    addressLine2: doc.receiptAddressLine2?.trim() ?? "",
    phone: doc.receiptPhone?.trim() ?? "",
    website: doc.receiptWebsite?.trim() ?? "",
    footerMessage: doc.receiptFooterMessage?.trim() || EMPTY_RECEIPT_BRANDING.footerMessage,
  };
}

export function receiptBrandingToDoc(branding: ReceiptBranding) {
  return {
    receiptRestaurantName: branding.restaurantName.trim(),
    receiptAddressLine1: branding.addressLine1.trim(),
    receiptAddressLine2: branding.addressLine2.trim(),
    receiptPhone: branding.phone.trim(),
    receiptWebsite: branding.website.trim(),
    receiptFooterMessage: branding.footerMessage.trim() || EMPTY_RECEIPT_BRANDING.footerMessage,
  };
}