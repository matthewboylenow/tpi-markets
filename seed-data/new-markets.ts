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
  /**
   * The equipment grid, in display order: a product slug, or a slug with a
   * name that replaces the product's own on this page only.
   */
  products: (string | { slug: string; name: string })[];
};

export function productSlug(p: NewMarket["products"][number]) {
  return typeof p === "string" ? p : p.slug;
}

export function productName(p: NewMarket["products"][number]) {
  return typeof p === "string" ? null : p.name;
}

/**
 * Tom, Dec 17: "Have both FB Shake and SS stripe." The shake and the striped
 * soft serve each get a card that says Flavor Burst.
 */
const BURGER_LINE: NewMarket["products"] = [
  "grill",
  { slug: "milkshakes", name: "Flavor Burst Shakes" },
  { slug: "flavor-burst", name: "Flavor Burst Striped Soft Serve" },
  "soft-serve",
];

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
    // lines the other dessert pages pair with it. Tom, Dec 17: "Like the Fro
    // Wilson and Acai."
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
    // Supplied by Matthew on the Dec 22 call with Tom.
    hero: {
      url: "/images/smash-burgers-on-the-grill.jpg",
      alt: "Smash burgers with melted cheese cooking on a two-sided grill",
    },
    products: BURGER_LINE,
  },
  {
    // Tom: "Hot chicken, the same as smash burgers."
    slug: "hot-chicken",
    name: "Hot Chicken Restaurant",
    blurb: "Hot chicken, shakes & soft serve",
    description:
      "Two-sided grills for the kitchen, plus shakes and soft serve with Flavor Burst.",
    fallbackGradient: "linear-gradient(135deg, #B91C1C 0%, #450A0A 100%)",
    // Supplied by Matthew on the Dec 22 call with Tom.
    hero: {
      url: "/images/hot-chicken-sandwich-and-shake.jpg",
      alt: "Hot chicken sandwich with slaw and pickles next to a strawberry shake",
    },
    products: BURGER_LINE,
  },
];
