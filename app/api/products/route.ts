import { NextResponse } from 'next/server';
import { FakeStoreProduct } from '@/lib/types';

// Helper function to map FakeStoreProduct to your app's Product type
const mapFakeStoreProductToAppProduct = (fakeProduct: FakeStoreProduct) => ({
  id: String(fakeProduct.id),
  name: fakeProduct.title,
  description: fakeProduct.description,
  price: fakeProduct.price,
  image: fakeProduct.image,
  stock: fakeProduct.rating.count > 0 ? fakeProduct.rating.count : 10, // Use rating.count as a proxy for stock, or default
  category: fakeProduct.category,
  rating: fakeProduct.rating, // Map the entire rating object
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchTerm = searchParams.get('search')?.toLowerCase();
  const minPrice = parseFloat(searchParams.get('minPrice') || '0');
  const maxPrice = parseFloat(searchParams.get('maxPrice') || String(Number.MAX_SAFE_INTEGER));
  const category = searchParams.get('category')?.toLowerCase();
  const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20; // Default limit for FakeStoreAPI
  const sort = searchParams.get('sort') || 'desc'; // Default sort

  let fakeStoreUrl = 'https://fakestoreapi.com/products';

  // If a specific category is requested, use the category endpoint
  if (category && category !== 'all') {
    fakeStoreUrl = `https://fakestoreapi.com/products/category/${encodeURIComponent(category)}`;
  } else {
    // Apply limit and sort only if not using the category endpoint
    fakeStoreUrl += `?limit=${limit}&sort=${sort}`;
  }

  try {
    const res = await fetch(fakeStoreUrl);

    if (!res.ok) {
      console.error(`Error fetching from FakeStoreAPI: ${res.status} ${res.statusText}`);
      return new NextResponse(JSON.stringify({ message: 'Failed to fetch products from external API' }), {
        status: res.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data: FakeStoreProduct[] = await res.json();
    let products = data.map(mapFakeStoreProductToAppProduct);

    // Apply search filter (FakeStoreAPI doesn't support this directly)
    if (searchTerm) {
      products = products.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm)
      );
    }

    // Apply price filter (FakeStoreAPI doesn't support this directly)
    products = products.filter(
      (product) => product.price >= minPrice && product.price <= maxPrice
    );

    // If category endpoint was used, it might not be sorted or limited, so we apply here.
    // If not using category endpoint, limit and sort were already applied by FakeStoreAPI.
    if (category && category !== 'all') {
      // Re-apply limit if the category endpoint returned more than requested
      if (products.length > limit) {
        products = products.slice(0, limit);
      }
      // Re-apply sort if the category endpoint was used (as it doesn't support sort param)
      if (sort) {
        products.sort((a, b) => {
          if (sort === 'asc') return a.price - b.price;
          return b.price - a.price;
        });
      }
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error in API route:', error);
    return new NextResponse(JSON.stringify({ message: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
