"use client"

import { useState, useEffect } from 'react';
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { notFound } from "next/navigation"
import { ShoppingCart, Star } from 'lucide-react' // Import Star icon
import { CartSidebar } from "@/components/cart-sidebar"
import { useCartStore } from "@/lib/cart-store"
import Link from "next/link"
import { Package2 } from 'lucide-react'
import { fetchProductById } from '@/lib/api';
import { Product } from '@/lib/types';

interface ProductDetailPageProps {
  params: {
    id: string;
  };
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    const getProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const fetchedProduct = await fetchProductById(params.id);
        if (!fetchedProduct) {
          notFound();
        }
        setProduct(fetchedProduct);
      } catch (err) {
        console.error("Error fetching product:", err);
        setError("Failed to load product details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    getProduct();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center">
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center text-red-500">
        <p>{error}</p>
        <Link href="/" className="text-blue-600 hover:underline mt-4">Go back to products</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center">
        <p>Product not found.</p>
        <Link href="/" className="text-blue-600 hover:underline mt-4">Go back to products</Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem(product);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Package2 className="h-6 w-6" />
            <span className="text-2xl font-bold">Moto Parts Shop</span>
          </Link>
          <CartSidebar />
        </div>
      </header>
      <main className="flex-1 py-8 px-4 md:px-6">
        <div className="container grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
          <div className="grid gap-4">
            <Image
              src={product.image || "/placeholder.svg"}
              alt={product.name}
              width={600}
              height={600}
              className="rounded-lg object-cover w-full aspect-square"
            />
          </div>
          <div className="grid gap-6">
            <div>
              <h1 className="text-3xl font-bold">{product.name}</h1>
              <div className="flex items-center gap-2 text-lg text-muted-foreground mt-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span>{product.rating.rate.toFixed(1)}</span>
                <span className="ml-1">({product.rating.count} reviews)</span>
              </div>
              <p className="text-2xl font-semibold mt-2">${product.price.toFixed(2)}</p>
              {product.stock === 0 && (
                <p className="text-red-500 text-lg mt-2">Out of Stock</p>
              )}
              {product.stock > 0 && product.stock <= 5 && (
                <p className="text-orange-500 text-lg mt-2">Low Stock: {product.stock} left!</p>
              )}
            </div>
            <div className="grid gap-4">
              <h2 className="text-xl font-semibold">Description</h2>
              <p className="text-muted-foreground">{product.description}</p>
            </div>
            <Button size="lg" onClick={handleAddToCart} disabled={product.stock === 0}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
          </div>
        </div>
      </main>
      <footer className="border-t py-6 px-4 md:px-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Moto Parts Shop. All rights reserved.
      </footer>
    </div>
  )
}
