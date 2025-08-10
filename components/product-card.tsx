"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useCartStore } from "@/lib/cart-store"
import { ShoppingCart, Star } from 'lucide-react' // Import Star icon
import { Product } from '@/lib/types'; // Import Product type from lib/types.ts

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    addItem(product);
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="p-0">
        <Link href={`/products/${product.id}`} className="block">
          <Image
            src={product.image || "/placeholder.svg"}
            alt={product.name}
            width={400}
            height={400}
            className="rounded-t-lg object-cover w-full aspect-square"
          />
        </Link>
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <Link href={`/products/${product.id}`}>
          <CardTitle className="text-lg font-semibold mb-2 line-clamp-2">{product.name}</CardTitle>
        </Link>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-2">{product.description}</p>
        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span>{product.rating.rate.toFixed(1)}</span>
          <span className="ml-1">({product.rating.count} reviews)</span>
        </div>
        <p className="text-lg font-bold">${product.price.toFixed(2)}</p>
        {product.stock === 0 && (
          <p className="text-red-500 text-sm mt-1">Out of Stock</p>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-orange-500 text-sm mt-1">Low Stock: {product.stock} left!</p>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button onClick={handleAddToCart} className="w-full" disabled={product.stock === 0}>
          <ShoppingCart className="mr-2 h-4 w-4" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
