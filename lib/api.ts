import { Product, FakeStoreProduct } from './types';

// Helper function to map FakeStoreProduct to your app's Product type
const mapFakeStoreProductToAppProduct = (fakeProduct: FakeStoreProduct): Product => ({
  id: String(fakeProduct.id),
  name: fakeProduct.title,
  description: fakeProduct.description,
  price: fakeProduct.price,
  image: fakeProduct.image,
  stock: fakeProduct.rating.count > 0 ? fakeProduct.rating.count : 10, // Use rating.count as a proxy for stock, or default
  category: fakeProduct.category,
  rating: fakeProduct.rating, // Map the entire rating object
});

interface FetchProductsParams {
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  category?: string;
  limit?: number;
  sort?: 'asc' | 'desc'; // Added sort parameter
}

// Modified to return products (no total count from FakeStoreAPI)
export async function fetchProducts(params: FetchProductsParams = {}): Promise<Product[]> {
  const url = new URL('/api/products', window.location.origin);
  if (params.search) url.searchParams.append('search', params.search);
  if (params.minPrice !== undefined) url.searchParams.append('minPrice', String(params.minPrice));
  if (params.maxPrice !== undefined) url.searchParams.append('maxPrice', String(params.maxPrice));
  if (params.category) url.searchParams.append('category', params.category);
  if (params.limit !== undefined) url.searchParams.append('limit', String(params.limit));
  if (params.sort) url.searchParams.append('sort', params.sort);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error('Failed to fetch products');
  }
  // The API route now returns an array of products directly
  return res.json();
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const res = await fetch(`/api/products/${id}`);
  if (res.status === 404) {
    return null; // Product not found
  }
  if (!res.ok) {
    throw new Error('Failed to fetch product');
  }
  return res.json();
}

// Function to get unique categories from FakeStoreAPI
export async function fetchCategories(): Promise<string[]> {
  try {
    const res = await fetch('https://fakestoreapi.com/products/categories');
    if (!res.ok) {
      console.error('Failed to fetch categories from FakeStoreAPI');
      return [];
    }
    const data: string[] = await res.json();
    return data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}
