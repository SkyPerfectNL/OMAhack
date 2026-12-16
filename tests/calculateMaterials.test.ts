import assert from "node:assert/strict";
import test from "node:test";

import { calculateEstimate } from "../src/core/calculateEstimate.ts";
import {
  calculateMaterials,
  getCoverageRange,
  getPackLitres,
} from "../src/core/calculateMaterials.ts";
import type {
  CatalogProduct,
  ProjectCalculationInput,
} from "../src/types/project.ts";

const paintProduct: CatalogProduct = {
  id: "paint-1",
  name: "Краска интерьерная для стен",
  price: 12,
  currency: "BYN",
  category: "Краски и лаки / интерьерная краска",
  pack_size: "2 л",
  coverage_m2_per_l: "8–10",
  intended_use: "Для внутренних работ",
  price_verified: false,
  availability_verified: false,
};

const paintInput: ProjectCalculationInput = {
  task: "paint-room",
  taskNote: "",
  room: {
    lengthM: 4,
    widthM: 3,
    heightM: 2.5,
    wastePercent: 10,
    wallCondition: "good",
  },
  style: "modern",
  customStyle: "",
  paletteId: null,
  budget: "comfort",
  coats: 2,
};

test("parses a coverage range from catalog text", () => {
  assert.deepEqual(getCoverageRange("8–10 м²/л"), { min: 8, max: 10 });
});

test("reads litres without treating package weight as volume", () => {
  assert.equal(getPackLitres({ ...paintProduct, pack_size: "2 л / 2,4 кг" }), 2);
  assert.equal(getPackLitres({ ...paintProduct, name: "Сухая смесь 5 кг", pack_size: "5 кг" }), null);
});

test("calculates a range of paint packages and rounds up", () => {
  const [material] = calculateMaterials(paintInput, [paintProduct]);

  assert.ok(material);
  assert.equal(material.quantity, null);
  assert.equal(material.quantityMin, 4);
  assert.equal(material.quantityMax, 5);
  assert.equal(material.calculationStatus, "calculated");
});

test("does not select radiator paint for room painting", () => {
  const radiatorPaint: CatalogProduct = {
    ...paintProduct,
    id: "radiator-paint",
    name: "Краска для радиаторов",
    intended_use: "Для внутренних работ",
  };

  assert.deepEqual(calculateMaterials(paintInput, [radiatorPaint]), []);
});

test("keeps an unverified price out of the confirmed estimate total", () => {
  const fixedCoverageProduct = {
    ...paintProduct,
    coverage_m2_per_l: 10,
    price_verified: false,
  };
  const [material] = calculateMaterials(
    { ...paintInput, coats: 1 },
    [fixedCoverageProduct],
  );

  assert.ok(material);
  const estimate = calculateEstimate([material]);

  assert.equal(estimate.total, null);
  assert.equal(estimate.status, "partial");
  assert.equal(estimate.indicativeSubtotal, 24);
  assert.ok(estimate.warnings.some((warning) => warning.includes("не подтверждена")));
});

test("rejects an invalid waste percentage in direct material calculations", () => {
  assert.throws(
    () => calculateMaterials({
      ...paintInput,
      room: { ...paintInput.room, wastePercent: 150 },
    }, [paintProduct]),
    RangeError,
  );
});
