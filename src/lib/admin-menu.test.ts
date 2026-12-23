import { describe, expect, it } from "vitest";

import {
  blockedCategoriesMessage,
  partitionCategoriesForDeletion,
} from "@/lib/admin-menu";

const categories = [
  { id: "cat-1", name: "Cafés", productCount: 0 },
  { id: "cat-2", name: "Postres", productCount: 3 },
  { id: "cat-3", name: "Coctelería", productCount: 0 },
];

describe("partitionCategoriesForDeletion", () => {
  it("splits deletable categories from blocked ones", () => {
    const { deletable, blocked } = partitionCategoriesForDeletion(categories);

    expect(deletable.map((category) => category.id)).toEqual([
      "cat-1",
      "cat-3",
    ]);
    expect(blocked.map((category) => category.id)).toEqual(["cat-2"]);
  });

  it("returns an empty partition for an empty list", () => {
    const { deletable, blocked } = partitionCategoriesForDeletion([]);

    expect(deletable).toEqual([]);
    expect(blocked).toEqual([]);
  });
});

describe("blockedCategoriesMessage", () => {
  it("returns an empty message when nothing is blocked", () => {
    expect(blockedCategoriesMessage([])).toBe("");
  });

  it("uses singular wording for one blocked category", () => {
    expect(
      blockedCategoriesMessage([
        { id: "cat-2", name: "Postres", productCount: 3 },
      ]),
    ).toContain("No se puede borrar «Postres»");
  });

  it("lists every blocked category", () => {
    const message = blockedCategoriesMessage([
      { id: "cat-2", name: "Postres", productCount: 3 },
      { id: "cat-4", name: "Snacks", productCount: 1 },
    ]);

    expect(message).toContain("«Postres»");
    expect(message).toContain("«Snacks»");
  });
});
