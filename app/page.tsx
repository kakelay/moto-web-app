"use client"

import { useState, useEffect, useMemo } from 'react';
import { ProductCard } from "@/components/product-card"
import { CartSidebar } from "@/components/cart-sidebar"
import Link from "next/link"
import { Package2, Search, LogIn, LogOut } from 'lucide-react' // Import LogIn, LogOut
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// Add Button to the import from "@/components/ui/button"
import { Button } from "@/components/ui/button"
import { fetchProducts, fetchCategories } from '@/lib/api';
import { Product } from '@/lib/types';
import { useAuthStore } from '@/lib/auth-store'; // Import admin auth store
import { useSession, signOut } from 'next-auth/react'; // Import useSession and signOut

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc'); // Default sort order

  const { isLoggedIn: isAdminLoggedIn, isAdmin } = useAuthStore(); // Admin auth store
  const { data: session, status } = useSession(); // Customer auth session

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    const getProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const fetchedProducts = await fetchProducts({
          search: debouncedSearchTerm,
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
          category: selectedCategory === 'all' ? undefined : selectedCategory,
          limit: 20, // Fetch a fixed number of products as FakeStoreAPI doesn't support skip
          sort: sortOrder,
        });
        setProducts(fetchedProducts);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to load products. Please try again later.");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    getProducts();
  }, [debouncedSearchTerm, priceRange, selectedCategory, sortOrder]);

  useEffect(() => {
    const getCategories = async () => {
      try {
        const categories = await fetchCategories();
        setAvailableCategories(categories);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    getCategories();
  }, []);

  const maxProductPrice = useMemo(() => {
    // FakeStoreAPI products can go up to ~1000 for some items, setting a reasonable max for the slider
    return 1000;
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Package2 className="h-6 w-6" />
            <span className="text-2xl font-bold">Moto Parts Shop</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/order-history" className="text-sm font-medium hover:underline">
              Order History
            </Link>
            {isAdminLoggedIn && isAdmin() ? (
              <Link href="/admin/dashboard" className="text-sm font-medium hover:underline">
                Admin Dashboard
              </Link>
            ) : (
              <Link href="/admin/login" className="text-sm font-medium hover:underline">
                Admin Login
              </Link>
            )}
            {status === 'authenticated' ? (
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <LogIn className="mr-2 h-4 w-4" />
                  Login
                </Button>
              </Link>
            )}
            <CartSidebar />
          </nav>
        </div>
      </header>
      <main className="flex-1 py-8 px-4 md:px-6">
        <div className="container">
          <h2 className="text-3xl font-bold mb-8 text-center">Our Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="md:col-span-1 flex flex-col gap-4 p-4 border rounded-lg">
              <h3 className="text-lg font-semibold">Filters & Sort</h3>
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-muted-foreground mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    type="text"
                    placeholder="Search products..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Price Range</label>
                <Slider
                  min={0}
                  max={maxProductPrice}
                  step={10}
                  value={priceRange}
                  onValueChange={(value) => setPriceRange(value as [number, number])}
                  className="w-[90%] mx-auto"
                />
                <div className="flex justify-between text-sm mt-2">
                  <span>${priceRange[0].toFixed(2)}</span>
                  <span>${priceRange[1].toFixed(2)}</span>
                </div>
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-muted-foreground mb-2">Category</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {availableCategories.map((cat) => (
                      <SelectItem key={cat} value={cat.toLowerCase()}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="sort" className="block text-sm font-medium text-muted-foreground mb-2">Sort By Price</label>
                <Select value={sortOrder} onValueChange={(value: 'asc' | 'desc') => setSortOrder(value)}>
                  <SelectTrigger id="sort">
                    <SelectValue placeholder="Sort order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desc">Price: High to Low</SelectItem>
                    <SelectItem value="asc">Price: Low to High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                <div className="col-span-full text-center text-muted-foreground">Loading products...</div>
              ) : error ? (
                <div className="col-span-full text-center text-red-500">{error}</div>
              ) : products.length === 0 ? (
                <div className="col-span-full text-center text-muted-foreground">No products found matching your criteria.</div>
              ) : (
                products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))
              )}
            </div>
          </div>
        </div>
      </main>
      <footer className="border-t py-6 px-4 md:px-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Moto Parts Shop. All rights reserved.
      </footer>
    </div>
  )
}

// Custom hook for debouncing
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
