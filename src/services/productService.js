import { seedProducts } from "../data/seed";
import { load, save, sleep } from "./mockDb";
import { logService } from "./logService";
import { DEFAULT_CATEGORY, DEFAULT_STOCK } from "../utils/constants";
const KEY = "mock:products";
const DEFAULT_IMG = "https://placehold.co/300x300?text=Rasm+yoq";

// Eski saqlangan mahsulotlarda qoldiq va chegirma yo'q, shuning uchun standart qiymat beriladi
export const loadProducts = () =>
  load(KEY, seedProducts).map((p) => ({
    stock: DEFAULT_STOCK,
    discount: 0,
    ...p,
  }));
export const saveProducts = (products) => save(KEY, products);

function validate(data) {
  const title = String(data.title ?? "").trim();
  const price = Number(data.price);
  const stock = Number(data.stock);
  const discount = Number(data.discount || 0);
  if (title.length < 2)
    throw new Error("Nomi kamida 2ta belgidan iborat bolishi kerak");
  if (!Number.isInteger(price) || price <= 0) {
    throw new Error("Narx musbat butun son bo'lishi kerak");
  }
  if (
    String(data.stock ?? "").trim() === "" ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    throw new Error("Qoldiq 0 yoki undan katta butun son bo'lishi kerak");
  }
  if (!Number.isInteger(discount) || discount < 0 || discount > 90) {
    throw new Error("Chegirma 0 dan 90 foizgacha bo'lishi kerak");
  }
  return {
    title,
    price,
    stock,
    discount,
    description: String(data.description ?? "").trim(),
    category: String(data.category ?? "").trim() || DEFAULT_CATEGORY,
    img: String(data.img ?? "").trim() || DEFAULT_IMG,
  };
}
export const produceService = {
  async list({ q = "", category = "" } = {}) {
    await sleep();
    const text = q.trim().toLowerCase();
    return loadProducts()
      .filter((p) => !text || p.title.toLowerCase().includes(text))
      .filter((p) => !category || p.category === category)
      .sort((a, b) => b.id - a.id);
  },
  async categories() {
    await sleep(150);
    return [...new Set(loadProducts().map((p) => p.category))].sort();
  },
  async get(id) {
    await sleep();
    const product = loadProducts().find((p) => p.id === Number(id));
    if (!product) throw new Error("Mahsulot topilmadi");
    return product;
  },
  async create(data) {
    await sleep();
    const value = validate(data);
    const products = loadProducts();
    const product = {
      id: Math.max(0, ...products.map((p) => p.id)) + 1,
      ...value,
    };
    saveProducts([...products, product]);
    logService.add(`Mahsulot #${product.id} "${product.title}" qo'shildi`);
    return product;
  },
  async update(id, data) {
    await sleep();
    const value = validate(data);
    const products = loadProducts();
    if (!products.some((p) => p.id === Number(id)))
      throw new Error("Mahsulot Topilmadi");
    const update = products.map((p) =>
      p.id === Number(id) ? { ...p, ...value } : p,
    );
    saveProducts(update);
    logService.add(`Mahsulot #${id} "${value.title}" o'zgartirildi`);
    return update.find((p) => p.id === Number(id));
  },
  async remove(id) {
    await sleep();
    const products = loadProducts();
    const product = products.find((p) => p.id === Number(id));
    saveProducts(products.filter((p) => p.id !== Number(id)));
    logService.add(`Mahsulot #${id} "${product?.title}" o'chirildi`);
  },
};
export default produceService;
