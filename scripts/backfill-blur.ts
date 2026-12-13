import fs from "fs";
import path from "path";
import { getPayload } from "payload";
import config from "@payload-config";
import { fetchPublicFile, makeBlurDataURL } from "../src/payload/hooks/blur";

// Top-level await is deliberate: `payload run` exits as soon as this module finishes evaluating.
// Run: npx cross-env NODE_OPTIONS=--no-deprecation payload run scripts/backfill-blur.ts
const payload = await getPayload({ config });
try {
  let updated = 0;
  let skipped = 0;
  const failed = new Set<string | number>();
  for (;;) {
    // Updated docs drop out of the filter, so always take page 1; failures are excluded by id.
    const page = await payload.find({
      collection: "media",
      where: {
        and: [
          { mimeType: { like: "image/" } },
          {
            or: [
              { blurDataURL: { exists: false } },
              { blurDataURL: { equals: "" } },
            ],
          },
          ...(failed.size ? [{ id: { not_in: [...failed] } }] : []),
        ],
      },
      limit: 50,
      depth: 0,
      pagination: false,
    });
    if (page.docs.length === 0) break;
    for (const doc of page.docs) {
      try {
        const local = path.resolve(".uploads/media", doc.filename ?? "");
        const buffer =
          doc.filename && fs.existsSync(local)
            ? fs.readFileSync(local)
            : doc.filename
              ? await fetchPublicFile({ ...doc, filename: doc.filename })
              : null;
        if (!buffer) throw new Error("no file");
        await payload.update({
          collection: "media",
          id: doc.id,
          data: { blurDataURL: await makeBlurDataURL(buffer) } as never,
          context: { disableRevalidate: true },
          overrideAccess: true,
        });
        updated++;
      } catch (err) {
        skipped++;
        failed.add(doc.id);
        payload.logger.warn(
          `[blur] skipped ${doc.filename}: ${(err as Error).message}`,
        );
      }
    }
  }
  console.log(`blur: ${updated} updated, ${skipped} skipped`);
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  await payload.destroy();
}
