/**
 * The three business pages Tom asked for on the Dec 16 call and in his
 * Dec 17 "Your business" email. One source for both the script that writes
 * them to the database (scripts/froyo-smash-hot-chicken.ts) and the preview
 * overlay that shows them on preview deployments before they go live.
 */
export type NewMarket = {
  slug: string;
  /** Singular: the page renders "Equipment for {name}s". */
  name: string;
  blurb: string;
  description: string;
  fallbackGradient: string;
  /** A photo in public/images/, or a product whose hero stands in for now. */
  hero: { url: string; alt: string } | { fromProduct: string };
  /** Product slugs for the equipment grid, in display order. */
  products: string[];
};

export const NEW_MARKETS: NewMarket[] = [
  {
    slug: "froyo-shops",
    name: "FroYo Shop",
    blurb: "Frozen yogurt shops & self-serve bars",
    description:
      "Frozen yogurt machines, Flavor Burst and self-serve options, sold, set up and serviced by one team.",
    fallbackGradient: "linear-gradient(135deg, #DB2777 0%, #581C87 100%)",
    hero: {
      url: "/images/frozen-yogurt.jpg",
      alt: "Frozen yogurt topped with bananas and strawberries",
    },
    // Tom named froyo. Fruit pumps, push-button self-serve and bowls are the
    // lines the other dessert pages pair with it.
    products: ["soft-serve", "flavor-burst", "wilson-pumps", "icetro-auto", "acai"],
  },
  {
    // Tom: "Smashburger: grills, shake with Flavor Burst, ice cream with
    // Flavor Burst."
    slug: "smash-burgers",
    name: "Smash Burger Shop",
    blurb: "Smash burgers, shakes & soft serve",
    description:
      "Two-sided grills for the burger line, plus shakes and soft serve with Flavor Burst.",
    fallbackGradient: "linear-gradient(135deg, #C2410C 0%, #431407 100%)",
    hero: { fromProduct: "grill" },
    products: ["grill", "milkshakes", "soft-serve", "flavor-burst"],
  },
  {
    // Tom: "Hot chicken, the same as smash burgers."
    slug: "hot-chicken",
    name: "Hot Chicken Shop",
    blurb: "Hot chicken, shakes & soft serve",
    description:
      "Two-sided grills for the kitchen, plus shakes and soft serve with Flavor Burst.",
    fallbackGradient: "linear-gradient(135deg, #B91C1C 0%, #450A0A 100%)",
    hero: { fromProduct: "milkshakes" },
    products: ["grill", "milkshakes", "soft-serve", "flavor-burst"],
  },
];
