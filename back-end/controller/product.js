import Product from "../model/product.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { parsePage, parseSortOrder, parseList, requireObjectId } from "../utils/validators.js";

const PAGE_SIZE = 30;
const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// every word must match the title, brand or category (singular/plural tolerant)
const searchConditions = (q) => {
  const variations = (word) =>
    word.endsWith("s") ? [word, word.slice(0, -1)] : [word, word + "s"];
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
    .map((word) => ({
      $or: variations(escapeRegex(word)).flatMap((v) => [
        { title: { $regex: v, $options: "i" } },
        { brand: { $regex: v, $options: "i" } },
        { category: { $regex: v, $options: "i" } },
      ]),
    }));
};

// Shared pagination + optional price sort
const paginated = (filter, req) => {
  const page = parsePage(req.query.page);
  let query = Product.find(filter);
  if (req.query.sort && req.query.order) {
    query = query.sort({ price: parseSortOrder(req.query.order) });
  }
  return query.skip(PAGE_SIZE * (page - 1)).limit(PAGE_SIZE);
};

class ProductController {
  // Shop page: filters + sort + pagination in one round trip
  static getShop = asyncHandler(async (req, res) => {
    const filter = {};
    const categories = parseList(req.query.category);
    if (categories.length) filter.category = { $in: categories };

    const price = {};
    if (req.query.minPrice !== undefined && req.query.minPrice !== "") {
      const min = Number(req.query.minPrice);
      if (Number.isFinite(min)) price.$gte = min;
    }
    if (req.query.maxPrice !== undefined && req.query.maxPrice !== "") {
      const max = Number(req.query.maxPrice);
      if (Number.isFinite(max)) price.$lte = max;
    }
    if (Object.keys(price).length) filter.price = price;
    if (req.query.onSale === "true") filter.discountPercentage = { $gt: 0 };
    // curated collections: Best Seller, Today's Deals, New Arrivals, Gift Ideas
    const tags = parseList(req.query.tag);
    if (tags.length) filter.tags = { $in: tags };
    // text search from the /search page
    const q = String(req.query.q ?? "").trim().slice(0, 60);
    if (q) filter.$and = searchConditions(q);

    const sorts = {
      latest: { createdAt: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      rating: { rating: -1 },
      discount: { discountPercentage: -1 },
    };
    const sort = sorts[req.query.sort] || sorts.latest;
    const page = parsePage(req.query.page);

    // Brand options reflect every other active filter (but not the brand
    // filter itself, so selecting one brand doesn't hide the rest).
    const brandOptionsFilter = { ...filter, brand: { $nin: [null, ""] } };
    const brands = parseList(req.query.brand, 50);
    if (brands.length) filter.brand = { $in: brands };

    const [result, total, brandRows] = await Promise.all([
      Product.find(filter).sort(sort).skip(PAGE_SIZE * (page - 1)).limit(PAGE_SIZE),
      Product.countDocuments(filter),
      Product.aggregate([
        { $match: brandOptionsFilter },
        { $group: { _id: "$brand", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      brands: brandRows.map((b) => ({ name: b._id, count: b.count })),
      result,
      total,
      page,
      pages: Math.ceil(total / PAGE_SIZE),
      pageSize: PAGE_SIZE,
      status: true,
    });
  });

  static getALLCategory = asyncHandler(async (req, res) => {
    const response = await Product.aggregate([
      { $group: { _id: "$category", images: { $first: "$thumbnail" } } },
    ]);
    res.json({ response, message: "Get all category successfully" });
  });

  static getproducts = asyncHandler(async (req, res) => {
    const result = await paginated({}, req);
    res.json({ result, message: "Get products successfully", status: true });
  });

  static getTotalProducts = asyncHandler(async (req, res) => {
    const filter =
      req.query.countCategory === "true"
        ? { category: { $in: parseList(req.query.category) } }
        : {};
    const count = await Product.countDocuments(filter);

    res.status(200).json({
      count,
      pages: Math.ceil(count / PAGE_SIZE),
      status: true,
      message: count ? "product count successfully" : "product not found",
    });
  });

  static getFilterCategory = asyncHandler(async (req, res) => {
    const categories = parseList(req.query.category);
    if (categories.length === 0) throw new AppError("Category is required", 400);

    const result = await paginated({ category: { $in: categories } }, req);
    res.json({ result, message: "Get all filter category successfully", status: true });
  });

  static getProductDetail = asyncHandler(async (req, res) => {
    const id = requireObjectId(req.params.id, "product id");
    const result = await Product.findById(id);
    if (!result) throw new AppError("Product not found", 404);
    res.json({ result, message: "Get product detail successfully", status: true });
  });

  static searchProducts = asyncHandler(async (req, res) => {
    const q = String(req.query.q ?? "").trim().slice(0, 60);
    if (!q) return res.json([]);

    const conditions = searchConditions(q);

    const products = await Product.find({ $and: conditions })
      .select("title thumbnail brand category price discountPercentage")
      .limit(30)
      .lean();

    // Best matches first: title starts with the query, then title contains it
    const needle = q.toLowerCase();
    const score = (p) => {
      const t = (p.title || "").toLowerCase();
      return t.startsWith(needle) ? 0 : t.includes(needle) ? 1 : 2;
    };
    products.sort((a, b) => score(a) - score(b));

    res.json(products.slice(0, 8));
  });

  static getTagsProducts = asyncHandler(async (req, res) => {
    const tagArray = parseList(req.query.tags);
    if (tagArray.length === 0) {
      return res.json({ result: [], message: "No tags provided", status: true });
    }

    const result = await Product.find({ tags: { $in: tagArray } })
      .sort({ id: -1 })
      .limit(31);

    res.json({ result, message: "Get tags products successfully", status: true });
  });
}

export default ProductController;
