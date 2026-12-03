import { describe, expect, it } from "vitest";
import { descendantCategoryIds } from "~~/server/utils/catalog-tree";

describe("descendantCategoryIds", () => {
  const categories = [
    { id: "root", parentId: null, slug: "root" },
    { id: "child-a", parentId: "root", slug: "child-a" },
    { id: "child-b", parentId: "root", slug: "child-b" },
    { id: "grandchild", parentId: "child-a", slug: "grandchild" },
    { id: "other", parentId: null, slug: "other" },
  ];

  it("returns the category and all nested descendants", () => {
    expect(descendantCategoryIds(categories, "root")).toEqual([
      "root",
      "child-a",
      "child-b",
      "grandchild",
    ]);
  });

  it("returns only the category when it has no children", () => {
    expect(descendantCategoryIds(categories, "other")).toEqual(["other"]);
  });

  it("does not loop on cyclic parent links", () => {
    expect(descendantCategoryIds([
      { id: "a", parentId: "b", slug: "a" },
      { id: "b", parentId: "a", slug: "b" },
    ], "a")).toEqual(["a", "b"]);
  });
});
