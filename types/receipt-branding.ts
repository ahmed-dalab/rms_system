export type ReceiptBranding = {
  restaurantName: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  website: string;
  footerMessage: string;
};

export const EMPTY_RECEIPT_BRANDING: ReceiptBranding = {
  restaurantName: "",
  addressLine1: "",
  addressLine2: "",
  phone: "",
  website: "",
  footerMessage: "Thank you",
};