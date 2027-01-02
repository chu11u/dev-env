import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getExtraPostCta } from "./postCtas.js";

describe("getExtraPostCta", () => {
  it("returns WhatsApp CTA for retinol-after-60 only", () => {
    const cta = getExtraPostCta("retinol-after-60");
    assert.ok(cta);
    assert.equal(cta?.label, "לתיאום אבחון אישי");
    assert.equal(cta?.href, "https://wa.me/972505115552");
    assert.equal(getExtraPostCta("summer-skincare-essentials"), undefined);
  });
});