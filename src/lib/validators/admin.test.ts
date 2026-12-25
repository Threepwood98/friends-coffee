import { describe, expect, it } from "vitest";

import {
  bulkDeleteSchema,
  categoryFormSchema,
  productFormSchema,
  productRowEditSchema,
  slugify,
} from "@/lib/validators/admin";

describe("slugify", () => {
  it("lowercases and kebab-cases", () => {
    expect(slugify("Café con Leche")).toBe("cafe-con-leche");
  });

  it("strips accents", () => {
    expect(slugify("Té Chai Especiado")).toBe("te-chai-especiado");
  });

  it("collapses separators and trims", () => {
    expect(slugify("  Chocolate   a la taza  ")).toBe("chocolate-a-la-taza");
    expect(slugify("café-mocca")).toBe("cafe-mocca");
  });

  it("returns empty string when input has no usable characters", () => {
    expect(slugify("???")).toBe("");
  });
});

const validProductForm = {
  name: "Cortado",
  slug: "",
  description: "Espresso con un chorrito de leche.",
  priceCup: "250",
  categoryId: "cat-1",
  available: "on",
  imageUrl: "",
};

describe("productFormSchema", () => {
  it("parses pesos as a whole number", () => {
    const result = productFormSchema.safeParse(validProductForm);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.priceCup).toBe(250);
    }
  });

  it("rejects a fractional price", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      priceCup: "170.5",
    });

    expect(result.success).toBe(false);
  });

  it("accepts any amount without an upper limit", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      priceCup: "500000",
    });

    expect(result.success).toBe(true);
  });

  it("treats a missing availability checkbox as false", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      available: undefined,
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.available).toBe(false);
    }
  });

  it("rejects missing name", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      name: "   ",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a negative price", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      priceCup: "-1",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a description over 1000 characters", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      description: "a".repeat(1001),
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty category id", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      categoryId: "",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a long valid description", () => {
    const result = productFormSchema.safeParse({
      ...validProductForm,
      description: "a".repeat(1000),
    });

    expect(result.success).toBe(true);
  });
});

const validCategoryForm = {
  name: "Cafés",
  slug: "cafes",
  position: "2",
};

describe("productRowEditSchema", () => {
  const validRow = {
    ...validProductForm,
    id: "product-1",
    available: "false",
    imageUrl: undefined,
  };

  it("keeps only the fields editable in the table", () => {
    expect(productRowEditSchema.parse({ ...validRow, priceCup: "0" })).toEqual({
      id: "product-1",
      name: "Cortado",
      categoryId: "cat-1",
      available: false,
      priceCup: 0,
    });
  });

  it.each(["", "   ", "170.5", "-1", "2147483648"])(
    "rejects invalid price %j",
    (priceCup) => {
      expect(
        productRowEditSchema.safeParse({ ...validRow, priceCup }).success,
      ).toBe(false);
    },
  );

  it("requires an explicit availability value", () => {
    expect(
      productRowEditSchema.safeParse({ ...validRow, available: null }).success,
    ).toBe(false);
  });

  it("accepts an optional Cloudinary photo", () => {
    const imageUrl =
      "https://res.cloudinary.com/demo/image/upload/v1/friends-coffee/products/cortado.webp";
    expect(productRowEditSchema.parse({ ...validRow, imageUrl }).imageUrl).toBe(
      imageUrl,
    );
  });

  it.each([
    "https://example.com/image.png",
    "http://res.cloudinary.com/demo/image/upload/photo.png",
    "https://res.cloudinary.com/demo/image/upload/photo.svg",
  ])("rejects an unsupported photo URL %s", (imageUrl) => {
    expect(
      productRowEditSchema.safeParse({ ...validRow, imageUrl }).success,
    ).toBe(false);
  });
});

describe("categoryFormSchema", () => {
  it("coerces the position to a number", () => {
    const result = categoryFormSchema.safeParse(validCategoryForm);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.position).toBe(2);
    }
  });

  it("rejects a negative position", () => {
    const result = categoryFormSchema.safeParse({
      ...validCategoryForm,
      position: "-3",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a blank name", () => {
    const result = categoryFormSchema.safeParse({
      ...validCategoryForm,
      name: "",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a name of exactly 50 characters", () => {
    const result = categoryFormSchema.safeParse({
      ...validCategoryForm,
      name: "a".repeat(50),
    });

    expect(result.success).toBe(true);
  });
});

describe("bulkDeleteSchema", () => {
  it("accepts one or more ids", () => {
    const result = bulkDeleteSchema.safeParse(["product-1", "product-2"]);

    expect(result.success).toBe(true);
  });

  it("rejects an empty selection", () => {
    const result = bulkDeleteSchema.safeParse([]);

    expect(result.success).toBe(false);
  });

  it("rejects blank ids", () => {
    const result = bulkDeleteSchema.safeParse(["product-1", "   "]);

    expect(result.success).toBe(false);
  });

  it("rejects more than 50 ids", () => {
    const result = bulkDeleteSchema.safeParse(
      Array.from({ length: 51 }, (_, index) => `product-${index}`),
    );

    expect(result.success).toBe(false);
  });

  it("accepts exactly 50 ids", () => {
    const result = bulkDeleteSchema.safeParse(
      Array.from({ length: 50 }, (_, index) => `product-${index}`),
    );

    expect(result.success).toBe(true);
  });
});
