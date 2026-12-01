import type { H3Event } from "h3";
import { createError } from "h3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  readValidBody: vi.fn(),
}));

vi.mock("../server/utils/admin-guard", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("../server/utils/admin-request", async (original) => ({
  ...await original<typeof import("../server/utils/admin-request")>(),
  readValidBody: mocks.readValidBody,
}));

const prisma = {
  category: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
  },
  product: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  redirect: { upsert: vi.fn() },
  $transaction: vi.fn(),
};

const event = {} as H3Event;
const product = {
  id: "product-id",
  slug: "jcb-3cx",
  categoryId: "child-id",
  category: { id: "child-id", title: "Excavators", slug: "excavators" },
  brand: "JCB",
  model: "3CX",
  shortDesc: null,
  pricePerShift: null,
  pricePerHour: null,
  photos: [],
  isPublished: true,
  sortOrder: 10,
  specs: [],
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("defineEventHandler", (handler: unknown) => handler);
  vi.stubGlobal("usePrisma", () => prisma);
  vi.stubGlobal("createError", createError);
  vi.stubGlobal("getRouterParam", () => "product-id");
  vi.stubGlobal("setResponseStatus", vi.fn());
  prisma.$transaction.mockImplementation(async (callback: (tx: typeof prisma) => Promise<unknown>) => callback(prisma));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("product category policy handlers", () => {
  it("POST rejects a product assigned to a root category before creating it", async () => {
    mocks.readValidBody.mockResolvedValue({ ...product, categoryId: "root-id" });
    prisma.category.findUnique.mockResolvedValue({ id: "root-id", parentId: null });
    const { default: handler } = await import("../server/api/admin/catalog/products/index.post");

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 400,
      data: { errors: [{ field: "categoryId", message: "Товар можно назначить только во вложенную категорию" }] },
    });
    expect(mocks.requireAdmin).toHaveBeenCalledWith(event);
    expect(prisma.category.findUnique).toHaveBeenCalledWith({
      where: { id: "root-id" }, select: { id: true, parentId: true },
    });
    expect(prisma.product.create).not.toHaveBeenCalled();
  });

  it("POST creates a product assigned to a child category", async () => {
    mocks.readValidBody.mockResolvedValue({
      categoryId: "child-id", brand: "JCB", model: "3CX", isPublished: true,
    });
    prisma.category.findUnique.mockResolvedValue({ id: "child-id", parentId: "root-id" });
    prisma.category.findFirst.mockResolvedValue(null);
    prisma.product.create.mockResolvedValue(product);
    const { default: handler } = await import("../server/api/admin/catalog/products/index.post");

    await expect(handler(event)).resolves.toEqual({ product });
    expect(prisma.product.create).toHaveBeenCalledExactlyOnceWith({
      data: {
        categoryId: "child-id", slug: "jcb-3cx", brand: "JCB", model: "3CX",
        shortDesc: null, pricePerShift: null, pricePerHour: null, photos: [],
        isPublished: true, sortOrder: 10, specs: { create: [] },
      },
      include: {
        specs: { orderBy: [{ sortOrder: "asc" }] },
        category: { select: { id: true, title: true, slug: true } },
      },
    });
    expect(setResponseStatus).toHaveBeenCalledWith(event, 201);
  });

  it("PATCH saves isPublished false when categoryId is null even if publication is requested", async () => {
    mocks.readValidBody.mockResolvedValue({ categoryId: null, isPublished: true });
    prisma.product.findUnique.mockResolvedValue(product);
    const unpublished = { ...product, categoryId: null, category: null, isPublished: false };
    prisma.product.update.mockResolvedValue(unpublished);
    prisma.category.findMany.mockResolvedValue([
      { id: "root-id", parentId: null, slug: "equipment" },
      { id: "child-id", parentId: "root-id", slug: "excavators" },
    ]);
    const { default: handler } = await import("../server/api/admin/catalog/products/[id].patch");

    await expect(handler(event)).resolves.toEqual({ product: unpublished });
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.product.update).toHaveBeenCalledExactlyOnceWith({
      where: { id: "product-id" },
      data: { categoryId: null, isPublished: false },
      include: {
        specs: { orderBy: [{ sortOrder: "asc" }] },
        category: { select: { id: true, title: true, slug: true } },
      },
    });
    expect(prisma.category.findUnique).not.toHaveBeenCalled();
  });

  it("PATCH rejects an existing root category when categoryId is omitted", async () => {
    mocks.readValidBody.mockResolvedValue({ isPublished: true });
    prisma.product.findUnique.mockResolvedValue({ ...product, categoryId: "root-id" });
    prisma.category.findUnique.mockResolvedValue({ parentId: null });
    const { default: handler } = await import("../server/api/admin/catalog/products/[id].patch");

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 400,
      data: { errors: [{ field: "categoryId", message: "Товар можно назначить только во вложенную категорию" }] },
    });
    expect(prisma.category.findUnique).toHaveBeenCalledWith({
      where: { id: "root-id" }, select: { parentId: true },
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(prisma.product.update).not.toHaveBeenCalled();
  });

  it("category PATCH rejects making a category with products a root", async () => {
    vi.stubGlobal("getRouterParam", () => "child-id");
    mocks.readValidBody.mockResolvedValue({ parentId: null });
    prisma.category.findUnique.mockResolvedValue({ id: "child-id", parentId: "root-id", slug: "excavators" });
    prisma.product.findFirst.mockResolvedValue({ id: "product-id" });
    const { default: handler } = await import("../server/api/admin/catalog/categories/[id].patch");

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 409,
      message: "Категорию с товарами нельзя сделать корневой",
    });
    expect(prisma.product.findFirst).toHaveBeenCalledWith({
      where: { categoryId: "child-id" }, select: { id: true },
    });
    expect(prisma.category.update).not.toHaveBeenCalled();
  });
});
