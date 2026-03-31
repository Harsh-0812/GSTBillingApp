import { getDb } from './db';

export interface Product {
  id?: number;
  name: string;
  hsnCode: string;
  price: number;
  gstSlab: number;
}

export const addProduct = async (product: Product) => {
  const db = await getDb();
  const result = await db.runAsync(
    'INSERT INTO Products (name, hsnCode, price, gstSlab) VALUES (?, ?, ?, ?)',
    [product.name, product.hsnCode, product.price, product.gstSlab]
  );
  return result.lastInsertRowId;
};

export const getProducts = async (): Promise<Product[]> => {
  const db = await getDb();
  return await db.getAllAsync<Product>('SELECT * FROM Products ORDER BY name ASC');
};

export const updateProduct = async (product: Product) => {
  const db = await getDb();
  await db.runAsync(
    'UPDATE Products SET name = ?, hsnCode = ?, price = ?, gstSlab = ? WHERE id = ?',
    [product.name, product.hsnCode, product.price, product.gstSlab, product.id!]
  );
};

export const deleteProduct = async (id: number) => {
  const db = await getDb();
  await db.runAsync('DELETE FROM Products WHERE id = ?', [id]);
};
