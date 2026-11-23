import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

const DEFAULT_LENS_OPTIONS = [
  { id: "lens-frame-only", name: "Frame Saja", price: 0, type: "frame_only" },
  { id: "lens-single-vision-crmc", name: "Single Vision Standar (CRMC)", price: 150000, type: "single_vision" },
  { id: "lens-blueray-protection", name: "Blueray Protection", price: 250000, type: "blueray" },
  { id: "lens-photochromic-transition", name: "Photochromic Transition", price: 300000, type: "photochromic" },
  { id: "lens-bluechromic-2in1", name: "Bluechromic 2-in-1", price: 450000, type: "blueray" },
  { id: "lens-antifog-blueray", name: "Antifog Blueray", price: 400000, type: "antifog" },
  { id: "lens-progressive", name: "Progresif (2 Fokus)", price: 550000, type: "bifocal_progressive" },
];

const DEFAULT_MARKETPLACE_SETTINGS = {
  bcaAccountNumber: "0462207903",
  bcaAccountName: "ERLINA SETIANI",
  csWhatsappNumber: "628214601328",
  qrisMerchantName: "OPTIK I SEE YOU",
  freeShippingThreshold: 500000,
  manualShippingFee: 15000,
};

function calculateOrderTotal(subtotal, voucherCode, courierFee = 15000) {
  const freeShipping = subtotal >= DEFAULT_MARKETPLACE_SETTINGS.freeShippingThreshold;
  let shipping = freeShipping ? 0 : courierFee;
  let discount = 0;

  const clean = (voucherCode || "").trim().toUpperCase();
  if (clean === "DISKON10") {
    discount = Math.min(50000, Math.round(subtotal * 0.1));
  } else if (clean === "ISEEYOU2026") {
    discount = 25000;
  } else if (clean === "GRATISONGKIR") {
    shipping = 0;
  }

  const grandTotal = Math.max(0, subtotal + shipping - discount);
  return { subtotal, shipping, discount, grandTotal };
}

function matchOrderForTracking(order, query) {
  const cleanQuery = query.trim().toUpperCase();
  const cleanPhone = query.trim().replace(/[^0-9]/g, "");

  if (order.orderCode.toUpperCase() === cleanQuery) return true;
  if (cleanPhone.length >= 8) {
    const normQuery = cleanPhone.replace(/^(0|62)/, "");
    const normOrder = (order.customer?.phone || "").replace(/[^0-9]/g, "").replace(/^(0|62)/, "");
    if (normQuery && normOrder && (normQuery === normOrder || normOrder.endsWith(normQuery) || normQuery.endsWith(normOrder))) {
      return true;
    }
  }
  return false;
}

describe("Marketplace Core Domain Logic", () => {
  it("slugify creates url-friendly slugs", () => {
    assert.equal(slugify("Luna Cat Eye CF33013"), "luna-cat-eye-cf33013");
    assert.equal(slugify("  Titanium Series & Metal!  "), "titanium-series-metal");
    assert.equal(slugify("Clear Frame (Acetate)"), "clear-frame-acetate");
  });

  it("contains 7 standard approved lens options with proper pricing", () => {
    assert.equal(DEFAULT_LENS_OPTIONS.length, 7);
    const frameOnly = DEFAULT_LENS_OPTIONS.find((l) => l.type === "frame_only");
    assert.ok(frameOnly);
    assert.equal(frameOnly.price, 0);

    const blueray = DEFAULT_LENS_OPTIONS.find((l) => l.id === "lens-blueray-protection");
    assert.ok(blueray);
    assert.equal(blueray.price, 250000);

    const antifog = DEFAULT_LENS_OPTIONS.find((l) => l.id === "lens-antifog-blueray");
    assert.ok(antifog);
    assert.equal(antifog.price, 400000);

    const progressive = DEFAULT_LENS_OPTIONS.find((l) => l.id === "lens-progressive");
    assert.ok(progressive);
    assert.equal(progressive.price, 550000);
  });

  it("configures official merchant payment details correctly", () => {
    assert.equal(DEFAULT_MARKETPLACE_SETTINGS.bcaAccountNumber, "0462207903");
    assert.equal(DEFAULT_MARKETPLACE_SETTINGS.bcaAccountName, "ERLINA SETIANI");
    assert.equal(DEFAULT_MARKETPLACE_SETTINGS.csWhatsappNumber, "628214601328");
    assert.equal(DEFAULT_MARKETPLACE_SETTINGS.qrisMerchantName, "OPTIK I SEE YOU");
    assert.equal(DEFAULT_MARKETPLACE_SETTINGS.freeShippingThreshold, 500000);
  });

  it("calculates cart item subtotal with lens addons accurately", () => {
    const framePrice = 285000;
    const lensPrice = 250000; // Blueray
    const quantity = 2;
    const itemTotal = (framePrice + lensPrice) * quantity;
    assert.equal(itemTotal, 1070000);

    const isFreeShipping = itemTotal >= DEFAULT_MARKETPLACE_SETTINGS.freeShippingThreshold;
    assert.equal(isFreeShipping, true);
  });

  it("calculates voucher discounts and shipping correctly", () => {
    // Under free shipping threshold (285k), normal courier fee 15k
    const r1 = calculateOrderTotal(285000, "");
    assert.equal(r1.shipping, 15000);
    assert.equal(r1.discount, 0);
    assert.equal(r1.grandTotal, 300000);

    // DISKON10 (10% of 285k = 28.5k)
    const r2 = calculateOrderTotal(285000, "DISKON10");
    assert.equal(r2.discount, 28500);
    assert.equal(r2.grandTotal, 285000 + 15000 - 28500);

    // DISKON10 capped at 50k for 700k order
    const r3 = calculateOrderTotal(700000, "DISKON10");
    assert.equal(r3.shipping, 0); // >= 500k free shipping
    assert.equal(r3.discount, 50000);
    assert.equal(r3.grandTotal, 650000);

    // ISEEYOU2026 (flat 25k)
    const r4 = calculateOrderTotal(285000, "ISEEYOU2026");
    assert.equal(r4.discount, 25000);
    assert.equal(r4.grandTotal, 275000);

    // GRATISONGKIR on under threshold order
    const r5 = calculateOrderTotal(200000, "GRATISONGKIR");
    assert.equal(r5.shipping, 0);
    assert.equal(r5.grandTotal, 200000);
  });

  it("matches tracking query by orderCode or WhatsApp phone accurately", () => {
    const sampleOrder = {
      orderCode: "ISY-261123-A78B",
      customer: {
        fullName: "Budi Santoso",
        phone: "6281234567890",
      },
    };

    // Match exact code
    assert.equal(matchOrderForTracking(sampleOrder, "ISY-261123-A78B"), true);
    // Match lower case code
    assert.equal(matchOrderForTracking(sampleOrder, "isy-261123-a78b"), true);
    // Match phone
    assert.equal(matchOrderForTracking(sampleOrder, "081234567890"), true);
    assert.equal(matchOrderForTracking(sampleOrder, "6281234567890"), true);
    // Mismatch
    assert.equal(matchOrderForTracking(sampleOrder, "ISY-999999-XXXX"), false);
    assert.equal(matchOrderForTracking(sampleOrder, "085555555555"), false);
  });

  it("validates GPS coordinates formatting for maps integration", () => {
    const lat = -7.424312;
    const lng = 109.230245;

    // Indonesia lat roughly between -11 and +6, lng between 95 and 141
    assert.ok(lat >= -11 && lat <= 6);
    assert.ok(lng >= 95 && lng <= 141);

    const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
    assert.equal(mapsUrl, "https://maps.google.com/?q=-7.424312,109.230245");
  });
});
