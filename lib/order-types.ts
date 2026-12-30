export type OrderContact = {
  name: string;
  email: string;
  phone: string;
  streetAddress: string;
  postalCode: string;
  city: string;
};

export type OrderConfirmation = {
  orderNumber: string;
  items: { productName: string; unitPriceOre: number; quantity: number }[];
  shippingOre: number;
  totalOre: number;
  contact: OrderContact;
};
