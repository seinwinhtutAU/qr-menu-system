import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildOrderItemTranslationsSnapshot,
  pickPrimaryDishFields,
  pickPrimaryText,
  sanitizeDishTranslations,
  sanitizeTextTranslations,
  translateCategoryName,
  translateDish,
  translateOnlineQrText,
  translateOrderItemName,
  translateOrderStatus,
  translateTableName,
} from "../src/lib/i18n";

describe("Trilingual DB & Context Helpers", () => {
  it("sanitizes translation objects and picks primary fallback text", () => {
    const cleanText = sanitizeTextTranslations({
      en: "  Specials  ",
      zh: "",
      my: "  အထူးဟင်းလျာ  ",
      fr: "ignored",
    });
    assert.deepEqual(cleanText, { en: "Specials", my: "အထူးဟင်းလျာ" });
    assert.equal(pickPrimaryText(undefined, cleanText), "Specials");
    assert.equal(pickPrimaryText(undefined, { zh: "招牌菜" }), "招牌菜");

    const cleanDish = sanitizeDishTranslations({
      zh: { name: " 鱼汤米线 ", description: " " },
      my: { name: " မုန့်ဟင်းခါး ", description: " ရိုးရာမုန့်ဟင်းခါး " },
    });
    const primary = pickPrimaryDishFields(undefined, undefined, cleanDish);
    assert.equal(primary.name, "鱼汤米线");
    assert.equal(primary.description, "ရိုးရာမုန့်ဟင်းခါး");
  });

  it("prioritizes DB translations and falls back cleanly", () => {
    const dishTrans = {
      en: { name: "Mohinga", description: "Burmese rice noodle fish soup" },
      zh: { name: "缅甸鱼汤米线", description: "经典浓汤米线" },
      my: { name: "မုန့်ဟင်းခါး", description: "မြန်မာ့ရိုးရာ မုန့်ဟင်းခါး" },
    };

    assert.equal(translateDish("Mohinga", "", "zh", dishTrans).name, "缅甸鱼汤米线");
    assert.equal(translateDish("Mohinga", "", "my", dishTrans).name, "မုန့်ဟင်းခါး");

    // Partial translation falls back to primary name when target language is missing
    const partialDish = { zh: { name: "新品汤面" } };
    assert.equal(translateDish("New Soup", "Hot soup", "my", partialDish).name, "New Soup");

    // Category & Table DB translations override pattern defaults
    assert.equal(
      translateCategoryName("VIP Menu", "my", { my: "VIP မီနူး" }),
      "VIP မီနူး"
    );
    assert.equal(
      translateTableName("Table 9", "zh", { zh: "九号包厢" }),
      "九号包厢"
    );
  });

  it("snapshots order item translations and resolves online QR labels", () => {
    const dishTrans = {
      en: { name: "Tea Leaf Salad" },
      zh: { name: "缅甸拌茶叶" },
      my: { name: "လက်ဖက်သုပ်" },
    };
    const snapshot = buildOrderItemTranslationsSnapshot("Tea Leaf Salad", dishTrans);
    assert.deepEqual(snapshot, {
      en: "Tea Leaf Salad",
      zh: "缅甸拌茶叶",
      my: "လက်ဖက်သုပ်",
    });
    assert.equal(translateOrderItemName("Tea Leaf Salad", "my", snapshot), "လက်ဖက်သုပ်");

    const qr = translateOnlineQrText(
      "Takeout",
      "Fast pickup",
      "zh",
      { zh: "外带自取码" },
      { zh: "扫码快速取餐" }
    );
    assert.equal(qr.label, "外带自取码");
    assert.equal(qr.note, "扫码快速取餐");
  });

  it("translates SERVED status contextually by fulfillment channel", () => {
    assert.equal(translateOrderStatus("SERVED", "DINE_IN", "en"), "Served");
    assert.equal(translateOrderStatus("SERVED", "PICKUP", "en"), "Ready for Pickup");
    assert.equal(translateOrderStatus("SERVED", "DELIVERY", "en"), "Out for Delivery");
    assert.equal(translateOrderStatus("SERVED", "PICKUP", "zh"), "可取餐");
    assert.equal(translateOrderStatus("SERVED", "PICKUP", "my"), "လာယူရန် အသင့်");
  });
});
