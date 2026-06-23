export const DEFAULT_ROOM_IMAGE = "/images/room-1.jpg";

const EUR_TO_XAF = 655.957;

const priceFormatter = new Intl.NumberFormat("fr-CM", {
  style: "currency",
  currency: "XAF",
  maximumFractionDigits: 0,
});

export const hotelContact = {
  addressLine1: "Boulevard de la Liberte",
  addressLine2: "Akwa, Douala, Cameroun",
  phone: "+237 233 43 12 12",
  email: "reservations@khhotel.cm",
};

export function formatPriceXaf(amount: number | string) {
  const numericAmount =
    typeof amount === "number" ? amount : Number.parseFloat(amount);

  if (!Number.isFinite(numericAmount)) {
    return priceFormatter.format(0);
  }

  return priceFormatter.format(numericAmount * EUR_TO_XAF);
}
