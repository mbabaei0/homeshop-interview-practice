const sekFormatter = new Intl.NumberFormat("sv-SE", {
  style: "currency",
  currency: "SEK",
  maximumFractionDigits: 0,
});

/** 7995 -> "7 995 kr" */
export function formatPrice(amount: number): string {
  return sekFormatter.format(amount);
}

export const CATEGORY_LABELS = {
  sofas: "Sofas & armchairs",
  storage: "Storage",
  lighting: "Lighting",
  beds: "Beds & mattresses",
  kitchen: "Kitchen & dining",
  outdoor: "Outdoor",
} as const;

export const CATEGORY_ICONS = {
  sofas: "🛋️",
  storage: "🗄️",
  lighting: "💡",
  beds: "🛏️",
  kitchen: "🍽️",
  outdoor: "🌳",
} as const;
