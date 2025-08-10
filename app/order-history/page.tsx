"use client"

import Link from 'next/link';
import { Package2, Package, Truck, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useOrderStore } from '@/lib/order-store';
import { OrderStatus } from '@/lib/types';

export default function OrderHistoryPage() {
  const { orders } = useOrderStore();

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'Processing':
        return <Package className="h-4 w-4 text-blue-500" />;
      case 'Shipped':
        return <Truck className="h-4 w-4 text-yellow-500" />;
      case 'Out for Delivery':
        return <Truck className="h-4 w-4 text-orange-500" />;
      case 'Delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'Cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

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
          </nav>
        </div>
      </header>
      <main className="flex-1 py-8 px-4 md:px-6">
        <div className="container max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-center">Your Order History</h1>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-muted-foreground py-16">
              <Package className="h-16 w-16 mb-4" />
              <p className="text-lg mb-4">You haven't placed any orders yet.</p>
              <Link href="/">
                <Button size="lg">Start Shopping</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6">
              {orders.map((order) => (
                <Card key={order.id}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xl">Order #{order.id}</CardTitle>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {getStatusIcon(order.orderStatus)}
                      <span>{order.orderStatus}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-2">
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Date:</span>
                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Total Items:</span>
                        <span>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total Price:</span>
                        <span>${order.totalPrice.toFixed(2)}</span>
                      </div>
                      <Separator className="my-2" />
                      <Link href={`/order-confirmation?orderId=${order.id}`}>
                        <Button variant="outline" className="w-full">
                          View Order Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <footer className="border-t py-6 px-4 md:px-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Moto Parts Shop. All rights reserved.
      </footer>
    </div>
  );
}
