/**
 * Formats a price value with the native currency symbol and formatting based on country.
 * Supports:
 * - Cameroon: FCFA (XAF)
 * - Nigeria: ₦ (NGN)
 * - United Kingdom: £ (GBP)
 * - Japan: ¥ (JPY)
 * - EU/France/Germany: € (EUR)
 * - Canada: C$ (CAD)
 * - USA/US/Default: $ (USD)
 */
export const formatCurrencyByCountry = (price: number, countryName: string): string => {
  const normalizedCountry = countryName?.toLowerCase().trim() || "";

  if (
    normalizedCountry.includes("cameroon") || 
    normalizedCountry.includes("cameroun") || 
    normalizedCountry.includes("cmr") || 
    normalizedCountry.includes("xaf")
  ) {
    // Cameroon currency (Central African CFA franc - FCFA)
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XAF",
      maximumFractionDigits: 0
    }).format(price).replace("FCFA", "FCFA").replace("XAF", "FCFA");
  }

  if (normalizedCountry.includes("nigeria") || normalizedCountry.includes("ngn") || normalizedCountry.includes("lagos")) {
    // Nigeria currency (Nigerian Naira - ₦)
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(price);
  }

  if (
    normalizedCountry.includes("united kingdom") || 
    normalizedCountry.includes("uk") || 
    normalizedCountry.includes("london") || 
    normalizedCountry.includes("gbp") ||
    normalizedCountry.includes("england")
  ) {
    // Great Britain currency (£)
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: 0
    }).format(price);
  }

  if (normalizedCountry.includes("japan") || normalizedCountry.includes("tokyo") || normalizedCountry.includes("jpy")) {
    // Japan currency (Japanese Yen - ¥)
    return new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency: "JPY"
    }).format(price);
  }

  if (
    normalizedCountry.includes("france") || 
    normalizedCountry.includes("germany") || 
    normalizedCountry.includes("europe") || 
    normalizedCountry.includes("berlin") || 
    normalizedCountry.includes("paris") || 
    normalizedCountry.includes("spain") || 
    normalizedCountry.includes("italy")
  ) {
    // Euro countries (€)
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0
    }).format(price);
  }

  if (normalizedCountry.includes("canada") || normalizedCountry.includes("cad") || normalizedCountry.includes("toronto")) {
    // Canada currency (C$)
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
      maximumFractionDigits: 0
    }).format(price);
  }

  // Default to USD ($)
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(price);
};

/**
 * Returns a brief description of the currency symbol for a given country name to guide users.
 */
export const getCurrencySymbolHintForCountry = (countryName: string): string => {
  const normalizedCountry = countryName?.toLowerCase().trim() || "";

  if (normalizedCountry.includes("cameroon") || normalizedCountry.includes("cameroun")) return "FCFA (XAF)";
  if (normalizedCountry.includes("nigeria")) return "₦ (Naira NGN)";
  if (normalizedCountry.includes("united kingdom") || normalizedCountry.includes("uk")) return "£ (Pounds GBP)";
  if (normalizedCountry.includes("japan")) return "¥ (Yen JPY)";
  if (normalizedCountry.includes("france") || normalizedCountry.includes("germany") || normalizedCountry.includes("spain")) return "€ (Euros EUR)";
  if (normalizedCountry.includes("canada")) return "C$ (Canadian CAD)";
  
  return "$ (USD)";
};
