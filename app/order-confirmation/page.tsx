"use client"

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package2, CheckCircle, Truck, Home, Package, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useOrderStore } from '@/lib/order-store';
import { useSearchParams } from 'next/navigation';
import { OrderStatus } from '@/lib/types';

export default function OrderConfirmationPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const getOrderById = useOrderStore((state) => state.getOrderById);
  const updateOrderStatus = useOrderStore((state) => state.updateOrderStatus);

  const [order, setOrder] = useState(orderId ? getOrderById(orderId) : undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Simulate delivery status updates
  useEffect(() => {
    if (!orderId) {
      setError('No order ID provided.');
      setLoading(false);
      return;
    }

    const fetchedOrder = getOrderById(orderId);
    if (!fetchedOrder) {
      setError('Order not found.');
      setLoading(false);
      return;
    }
    setOrder(fetchedOrder);
    setLoading(false);

    // Simulate status progression
    const statusSequence: OrderStatus[] = ['Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
    let currentIndex = statusSequence.indexOf(fetchedOrder.orderStatus);

    const interval = setInterval(() => {
      if (currentIndex < statusSequence.length - 1) {
        currentIndex++;
        const newStatus = statusSequence[currentIndex];
        updateOrderStatus(orderId, newStatus);
        setOrder((prevOrder) => prevOrder ? { ...prevOrder, orderStatus: newStatus } : prevOrder);
      } else {
        clearInterval(interval); // Stop when delivered
      }
    }, 5000); // Update every 5 seconds for demo

    return () => clearInterval(interval); // Cleanup on unmount
  }, [orderId, getOrderById, updateOrderStatus]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-background px-4 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg text-muted-foreground">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-background px-4 text-center">
        <XCircle className="h-12 w-12 text-red-500 mb-4" />
        <h1 className="text-3xl font-bold mb-4">Order Not Found</h1>
        <p className="text-lg text-muted-foreground mb-8">{error || 'The order you are looking for does not exist.'}</p>
        <Link href="/">
          <Button size="lg">Go to Products</Button>
        </Link>
      </div>
    );
  }

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'Processing':
        return <Package className="h-5 w-5 text-blue-500" />;
      case 'Shipped':
        return <Truck className="h-5 w-5 text-yellow-500" />;
      case 'Out for Delivery':
        return <Truck className="h-5 w-5 text-orange-500" />;
      case 'Delivered':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'Cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusClass = (status: OrderStatus, currentStatus: OrderStatus) => {
    const statusIndex = ['Processing', 'Shipped', 'Out for Delivery', 'Delivered'].indexOf(status);
    const currentIndex = ['Processing', 'Shipped', 'Out for Delivery', 'Delivered'].indexOf(currentStatus);

    if (statusIndex <= currentIndex) {
      return 'font-medium text-primary'; // Highlight completed/current steps
    }
    return 'text-muted-foreground'; // Dim future steps
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Package2 className="h-6 w-6" />
            <span className="text-2xl font-bold">Moto Parts Shop</span>
          </Link>
        </div>
      </header>
      <main className="flex-1 py-8 px-4 md:px-6">
        <div className="container max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-4 text-center">Order Confirmation</h1>
          <p className="text-lg text-muted-foreground mb-8 text-center">
            Your order <span className="font-semibold">#{order.id}</span> has been placed successfully!
          </p>

          <div className="grid gap-8 md:grid-cols-2">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Order Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Image
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          width={48}
                          height={48}
                          className="rounded-md object-cover aspect-square"
                        />
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Total:</span>
                  <span>${order.totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-muted-foreground mt-2">
                  <span>Payment Method:</span>
                  <span>{order.paymentMethod === 'card' ? 'Credit Card' : 'KHQR Code'}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>Payment Status:</span>
                  <span className={`font-semibold ${order.paymentStatus === 'SUCCESS' ? 'text-green-600' : order.paymentStatus === 'FAILED' ? 'text-red-600' : 'text-orange-600'}`}>
                    {order.paymentStatus}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Delivery & Tracking */}
            <Card>
              <CardHeader>
                <CardTitle>Delivery & Tracking</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Delivery Address:</h3>
                  <p>{order.deliveryInfo.fullName}</p>
                  <p>{order.deliveryInfo.addressLine1}</p>
                  {order.deliveryInfo.addressLine2 && <p>{order.deliveryInfo.addressLine2}</p>}
                  <p>{order.deliveryInfo.city}, {order.deliveryInfo.postalCode}</p>
                  <p>Phone: {order.deliveryInfo.phone}</p>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-2">Tracking Number:</h3>
                  <p className="text-lg font-mono text-primary-foreground bg-primary px-3 py-1 rounded-md inline-block">
                    {order.trackingNumber}
                  </p>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-2">Current Status:</h3>
                  <div className="flex items-center gap-2 text-lg font-medium">
                    {getStatusIcon(order.orderStatus)}
                    <span>{order.orderStatus}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Last updated: {new Date(order.updatedAt).toLocaleString()}</p>
                </div>
                <Separator />
                <div className="grid gap-2">
                  <h3 className="font-semibold">Tracking Progress:</h3>
                  <div className="flex items-center gap-2">
                    <Package className={`h-5 w-5 ${getStatusClass('Processing', order.orderStatus)}`} />
                    <span className={getStatusClass('Processing', order.orderStatus)}>Order Processing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className={`h-5 w-5 ${getStatusClass('Shipped', order.orderStatus)}`} />
                    <span className={getStatusClass('Shipped', order.orderStatus)}>Order Shipped</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className={`h-5 w-5 ${getStatusClass('Out for Delivery', order.orderStatus)}`} />
                    <span className={getStatusClass('Out for Delivery', order.orderStatus)}>Out for Delivery</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Home className={`h-5 w-5 ${getStatusClass('Delivered', order.orderStatus)}`} />
                    <span className={getStatusClass('Delivered', order.orderStatus)}>Delivered</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 text-center">
            <Link href="/">
              <Button size="lg">Continue Shopping</Button>
            </Link>
          </div>
        </div>
      </main>
      <footer className="border-t py-6 px-4 md:px-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Moto Parts Shop. All rights reserved.
      </footer>
    </div>
  );
}
