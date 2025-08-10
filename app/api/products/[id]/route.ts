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

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const { id } = params;

  try {
    const res = await fetch(`https://fakestoreapi.com/products/${id}`);

    if (res.status === 404) {
      return new NextResponse(JSON.stringify({ message: 'Product not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!res.ok) {
      console.error(`Error fetching from FakeStoreAPI: ${res.status} ${res.statusText}`);
      return new NextResponse(JSON.stringify({ message: 'Failed to fetch product from external API' }), {
        status: res.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const fakeProduct: FakeStoreProduct = await res.json();
    const product = mapFakeStoreProductToAppProduct(fakeProduct);

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error in API route:', error);
    return new NextResponse(JSON.stringify({ message: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
