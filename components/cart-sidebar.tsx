"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { ShoppingCart, X } from 'lucide-react'
import Image from "next/image"
import { useCartStore } from "@/lib/cart-store"
import Link from "next/link"

export function CartSidebar() {
  const { items, removeItem, updateQuantity, getTotalItems, getTotalPrice } = useCartStore();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <ShoppingCart className="h-5 w-5" />
          {getTotalItems() > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold">
              {getTotalItems()}
            </span>
          )}
          <span className="sr-only">View cart</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Your Cart ({getTotalItems()})</SheetTitle>
        </SheetHeader>
        <Separator />
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-grow text-muted-foreground">
            <ShoppingCart className="h-12 w-12 mb-4" />
            <p>Your cart is empty.</p>
            <p>Start adding some awesome motorcycle parts!</p>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-grow pr-4">
              <div className="grid gap-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
                    <Link href={`/products/${item.id}`} className="shrink-0">
                      <Image
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="rounded-md object-cover aspect-square"
                      />
                    </Link>
                    <div className="grid gap-1 flex-grow">
                      <Link href={`/products/${item.id}`} className="font-medium line-clamp-1">
                        {item.name}
                      </Link>
                      <div className="flex items-center gap-2 text-sm">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          -
                        </Button>
                        <span>{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                        >
                          +
                        </Button>
                        <span className="ml-auto font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} className="shrink-0">
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remove item</span>
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <Separator className="my-4" />
            <div className="grid gap-2">
              <div className="flex items-center justify-between font-semibold">
                <span>Total:</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
              <Link href="/checkout" className="w-full">
                <Button size="lg" className="w-full" disabled={items.length === 0}>
                  Proceed to Checkout
                </Button>
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
