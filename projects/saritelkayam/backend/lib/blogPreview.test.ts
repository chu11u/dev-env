import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getAllowedPreviewSlugs,
  isPreviewSlugAllowed,
} from "./blogPreview.js";

describe("getAllowedPreviewSlugs", () => {
  it("returns empty set when unset or blank", () => {
    assert.deepEqual(getAllowedPreviewSlugs(undefined), new Set());
    assert.deepEqual(getAllowedPreviewSlugs(""), new Set());
    assert.deepEqual(getAllowedPreviewSlugs("  ,  "), new Set());
  });

  it("trims and splits comma-separated slugs", () => {
    assert.deepEqual(
      getAllowedPreviewSlugs("retinol-after-60, summer-skincare "),
      new Set(["retinol-after-60", "summer-skincare"]),
    );
  });
});

describe("isPreviewSlugAllowed", () => {
  it("matches only allowlisted slugs", () => {
    const allowed = new Set(["draft-one"]);
    assert.equal(isPreviewSlugAllowed("draft-one", allowed), true);
    assert.equal(isPreviewSlugAllowed("other", allowed), false);
  });
});