export const brand = {
  name: "RouteKid",
  tagline: "Safe journeys. Happier families.",
  description:
    "School, activity and home transportation — safely coordinated.",
  logoText: "RouteKid",
  supportEmail: "support@routekid.cy",
  locale: "en-CY",
  timezone: "Europe/Nicosia",
  currency: "EUR",
} as const;

export type BrandConfig = typeof brand;
