/**
 * PREVIEW ONLY. Shows the business pages in seed-data/new-markets.ts on
 * Vercel preview deployments without writing them to the database, so they
 * can be reviewed before they go live. Preview and production share one
 * database, so this is the only way to show a page that is not live yet.
 *
 * Does nothing in production (VERCEL_ENV !== "preview"), and steps aside for
 * any slug that already exists in the database. Delete this folder and its
 * three call sites once the pages are live.
 */
import { asc, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  products,
  productMachines,
  productVariants,
  type BusinessType,
  type BusinessSection,
  type Image as ImageRow,
} from "@/lib/db/schema";
import { plainTextToTiptap } from "@/lib/utils";
import {
  NEW_MARKETS,
  productName,
  productSlug,
  type NewMarket,
} from "@/seed-data/new-markets";

const ENABLED = process.env.VERCEL_ENV === "preview";

function fakeImage(id: number, url: string, alt: string): ImageRow {
  return {
    id,
    url,
    blobPathname: null,
    altText: alt,
    sourceType: "external",
    width: null,
    height: null,
    createdAt: new Date(),
  };
}

function fakeBusiness(seed: NewMarket, index: number): BusinessType {
  const now = new Date();
  return {
    // Negative ids can never collide with a serial primary key.
    id: -(index + 1),
    slug: seed.slug,
    name: seed.name,
    blurb: seed.blurb,
    description: plainTextToTiptap(seed.description),
    heroImageId: null,
    fallbackGradient: seed.fallbackGradient,
    cardHref: null,
    sortOrder: 10_000 + index,
    createdAt: now,
    updatedAt: now,
  };
}

async function loadProducts(slugs: string[]) {
  if (slugs.length === 0) return [];
  return db.query.products.findMany({
    where: inArray(products.slug, slugs),
    with: {
      heroImage: true,
      secondaryImage: true,
      productMachines: {
        orderBy: asc(productMachines.sortOrder),
        with: { machine: { with: { image: true } } },
      },
      variants: {
        orderBy: asc(productVariants.sortOrder),
        with: { image: true },
      },
    },
  });
}

async function build(seed: NewMarket, index: number) {
  const wanted = seed.products.map(productSlug);
  if ("fromProduct" in seed.hero) wanted.push(seed.hero.fromProduct);
  const rows = await loadProducts([...new Set(wanted)]);
  const bySlug = new Map(rows.map((p) => [p.slug, p]));

  const business = fakeBusiness(seed, index);
  const heroImage: ImageRow | null =
    "url" in seed.hero
      ? fakeImage(business.id, seed.hero.url, seed.hero.alt)
      : bySlug.get(seed.hero.fromProduct)?.heroImage ?? null;

  const businessProducts = seed.products.flatMap((entry, i) => {
    const product = bySlug.get(productSlug(entry));
    if (!product) return [];
    return [
      {
        businessTypeId: business.id,
        productId: product.id,
        nameOverride: productName(entry),
        sortOrder: i,
        product,
      },
    ];
  });

  return {
    ...business,
    heroImage,
    sections: [] as (BusinessSection & { image: ImageRow | null })[],
    businessProducts,
  };
}

/** A not-yet-live business page by slug, or null. Preview deployments only. */
export async function previewBusiness(slug: string) {
  if (!ENABLED) return null;
  const index = NEW_MARKETS.findIndex((m) => m.slug === slug);
  if (index === -1) return null;
  return build(NEW_MARKETS[index], index);
}

/** Homepage cards for the not-yet-live pages. Preview deployments only. */
export async function previewBusinessCards(existingSlugs: string[]) {
  if (!ENABLED) return [];
  const pending = NEW_MARKETS.map((seed, index) => ({ seed, index })).filter(
    ({ seed }) => !existingSlugs.includes(seed.slug)
  );
  const built = await Promise.all(
    pending.map(({ seed, index }) => build(seed, index))
  );
  return built.map((b) => ({
    business: b,
    productCount: b.businessProducts.length,
  }));
}
