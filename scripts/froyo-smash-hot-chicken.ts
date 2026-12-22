/**
 * Adds three business pages Tom asked for on the Dec 16 call and in his
 * Dec 17 "Your business" email: FroYo Shop, Smash Burger Shop and Hot Chicken
 * Shop. They land first on the homepage grid, in that order.
 *
 *   npm run froyo-smash-hot-chicken
 *
 * Additive and idempotent: safe against production, safe to re-run. Run it
 * after deploying, since the FroYo and Smash Burger heroes are served from public/images/.
 *
 * Hot Chicken has no photo of its own yet. Until one is uploaded in /admin
 * it borrows the milkshakes product photo.
 */
import "./load-env";
import { and, eq } from "drizzle-orm";
import { db } from "../lib/db";
import {
  images,
  businessTypes,
  businessProducts,
  products,
} from "../lib/db/schema";
import { plainTextToTiptap } from "../lib/utils";
import {
  NEW_MARKETS,
  productName,
  productSlug,
  type NewMarket,
} from "../seed-data/new-markets";

type BusinessSeed = NewMarket;
const BUSINESSES = NEW_MARKETS;

async function imageIdForUrl(url: string, alt: string) {
  const known = await db
    .select({ id: images.id })
    .from(images)
    .where(eq(images.url, url));
  if (known[0]) return known[0].id;
  const [row] = await db
    .insert(images)
    .values({ url, altText: alt, sourceType: "external" })
    .returning();
  return row.id;
}

async function heroImageId(hero: BusinessSeed["hero"]) {
  if ("url" in hero) return imageIdForUrl(hero.url, hero.alt);
  const source = await db.query.products.findFirst({
    where: eq(products.slug, hero.fromProduct),
  });
  return source?.heroImageId ?? null;
}

async function upsertBusiness(seed: BusinessSeed, index: number) {
  let business = await db.query.businessTypes.findFirst({
    where: eq(businessTypes.slug, seed.slug),
  });

  if (business) {
    // Text only on re-runs: a photo or card order set in /admin sticks.
    await db
      .update(businessTypes)
      .set({
        name: seed.name,
        blurb: seed.blurb,
        description: plainTextToTiptap(seed.description),
        fallbackGradient: seed.fallbackGradient,
        updatedAt: new Date(),
      })
      .where(eq(businessTypes.id, business.id));
    console.log(`= ${seed.name} updated (id ${business.id})`);
  } else {
    const [row] = await db
      .insert(businessTypes)
      .values({
        slug: seed.slug,
        name: seed.name,
        blurb: seed.blurb,
        description: plainTextToTiptap(seed.description),
        heroImageId: await heroImageId(seed.hero),
        fallbackGradient: seed.fallbackGradient,
        // Tom, Dec 22: the three new cards go first on the homepage, in
        // the order they are listed in seed-data/new-markets.ts.
        sortOrder: firstSortOrder + index,
      })
      .returning();
    business = row;
    console.log(`+ ${seed.name} created (id ${business.id}), card ${index + 1} on the homepage`);
  }

  const existingLinks = await db
    .select({ productId: businessProducts.productId })
    .from(businessProducts)
    .where(eq(businessProducts.businessTypeId, business.id));

  for (const [i, entry] of seed.products.entries()) {
    const slug = productSlug(entry);
    const nameOverride = productName(entry);
    const product = await db.query.products.findFirst({
      where: eq(products.slug, slug),
    });
    if (!product) {
      console.warn(`  ! No product with slug "${slug}", skipped.`);
      continue;
    }
    if (existingLinks.some((l) => l.productId === product.id)) {
      await db
        .update(businessProducts)
        .set({ sortOrder: i, nameOverride })
        .where(
          and(
            eq(businessProducts.businessTypeId, business.id),
            eq(businessProducts.productId, product.id)
          )
        );
      console.log(`  = ${product.name} (position ${i})`);
    } else {
      await db.insert(businessProducts).values({
        businessTypeId: business.id,
        productId: product.id,
        nameOverride,
        sortOrder: i,
      });
      console.log(`  + ${product.name} linked (position ${i})`);
    }
  }

  console.log(`  /business/${seed.slug}\n`);
}

/** Sort order for the first new card: far enough below every existing one. */
let firstSortOrder = 0;

async function main() {
  const newSlugs = BUSINESSES.map((b) => b.slug);
  const all = await db
    .select({ slug: businessTypes.slug, s: businessTypes.sortOrder })
    .from(businessTypes);
  const others = all.filter((r) => !newSlugs.includes(r.slug));
  firstSortOrder = Math.min(0, ...others.map((r) => r.s)) - BUSINESSES.length;

  for (const [index, seed] of BUSINESSES.entries()) {
    await upsertBusiness(seed, index);
  }
  console.log("Done.");
  console.log(
    "  ! Hot Chicken Restaurant uses a stand-in photo (milkshakes). Upload a real one in /admin."
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
