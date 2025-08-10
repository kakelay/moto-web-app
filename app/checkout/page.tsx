"use client"

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package2, CheckCircle, Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/lib/cart-store';
import { useOrderStore } from '@/lib/order-store'; // Import order store
import { GenerateKhqrResponse, CheckKhqrStatusResponse, DeliveryInfo, Order } from '@/lib/types';
import { useRouter } from 'next/navigation'; // Import useRouter
import { useSession } from 'next-auth/react'; // Import useSession

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const addOrder = useOrderStore((state) => state.addOrder);
  const { data: session, status } = useSession(); // Get session data

  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'card'>('card');
  const [orderConfirmed, setOrderConfirmed] = useState(false); // This will now trigger redirect

  // Delivery Info states
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    postalCode: '',
  });
  const [deliveryErrors, setDeliveryErrors] = useState<Record<string, string>>({});

  // KHQR specific states
  const [qrCodeData, setQrCodeData] = useState<GenerateKhqrResponse | null>(null);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'PENDING' | 'SUCCESS' | 'FAILED' | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [khqrError, setKhqrError] = useState<string | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'loading') return; // Do nothing while session is loading
    if (!session) {
      router.push('/login?callbackUrl=/checkout');
    }
  }, [session, status, router]);

  const validateDeliveryInfo = () => {
    const errors: Record<string, string> = {};
    if (!deliveryInfo.fullName.trim()) errors.fullName = 'Full Name is required.';
    if (!deliveryInfo.phone.trim()) errors.phone = 'Phone Number is required.';
    if (!deliveryInfo.addressLine1.trim()) errors.addressLine1 = 'Address Line 1 is required.';
    if (!deliveryInfo.city.trim()) errors.city = 'City is required.';
    if (!deliveryInfo.postalCode.trim()) errors.postalCode = 'Postal Code is required.';
    setDeliveryErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleDeliveryInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setDeliveryInfo((prev) => ({ ...prev, [id]: value }));
    // Clear error when user starts typing
    if (deliveryErrors[id]) {
      setDeliveryErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  const createAndSaveOrder = (paymentStatus: 'SUCCESS' | 'FAILED') => {
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const trackingNumber = `TRK-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`; // Generate tracking number
    const newOrder: Order = {
      id: orderId,
      items: items,
      totalPrice: getTotalPrice(),
      deliveryInfo: deliveryInfo,
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus,
      orderStatus: 'Processing', // Initial delivery status
      trackingNumber: trackingNumber, // Assign tracking number
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addOrder(newOrder);
    clearCart();
    router.push(`/order-confirmation?orderId=${orderId}`);
  };

  const handleGenerateKhqr = async () => {
    if (!validateDeliveryInfo()) return;

    setIsGeneratingQr(true);
    setKhqrError(null);
    setPaymentStatus(null); // Reset status when generating new QR
    try {
      const response = await fetch('/api/khqr/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: getTotalPrice(),
          currency: 'USD', // Assuming USD, adjust as needed
          orderId: `order_${Date.now()}`, // Unique ID for the order
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to generate QR code.');
      }
      const data: GenerateKhqrResponse = await response.json();
      setQrCodeData(data);
      setPaymentStatus('PENDING');
    } catch (error: any) {
      console.error('Error generating KHQR:', error);
      setKhqrError(error.message || 'Could not generate QR code.');
      setQrCodeData(null);
    } finally {
      setIsGeneratingQr(false);
    }
  };

  const handleCheckKhqrStatus = async () => {
    if (!qrCodeData?.transactionId) return;

    setIsCheckingStatus(true);
    setKhqrError(null);
    try {
      const response = await fetch('/api/khqr/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId: qrCodeData.transactionId }),
      });
      if (!response.ok) {
        throw new Error('Failed to check payment status.');
      }
      const data: CheckKhqrStatusResponse = await response.json();
      setPaymentStatus(data.status);
      if (data.status === 'SUCCESS') {
        createAndSaveOrder('SUCCESS');
      }
    } catch (error: any) {
      console.error('Error checking KHQR status:', error);
      setKhqrError(error.message || 'Could not check payment status.');
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleConfirmOrder = () => {
    if (!validateDeliveryInfo()) return;

    if (paymentMethod === 'card') {
      // Simulate card payment success
      console.log('Order Confirmed via Card!', {
        items,
        total: getTotalPrice(),
        deliveryInfo,
      });
      createAndSaveOrder('SUCCESS');
    }
    // For QR, confirmation happens via status check
  };

  // Trigger QR generation when QR method is selected and no QR data exists
  useEffect(() => {
    if (paymentMethod === 'qr' && !qrCodeData && !isGeneratingQr && !khqrError) {
      handleGenerateKhqr();
    }
  }, [paymentMethod, qrCodeData, isGeneratingQr, khqrError]);


  if (items.length === 0 && !orderConfirmed) { // Only show empty cart if not already confirmed
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-background px-4 text-center">
        <h1 className="text-3xl font-bold mb-4">Your Cart is Empty</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Please add items to your cart before proceeding to checkout.
        </p>
        <Link href="/">
          <Button size="lg">Go to Products</Button>
        </Link>
      </div>
    );
  }

  // Show loading or redirect if session is not ready or not authenticated
  if (status === 'loading' || !session) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-background px-4 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg text-muted-foreground">Loading authentication...</p>
      </div>
    );
  }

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
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Checkout</h2>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Order Summary */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
                <CardDescription>Review your items before completing the purchase.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {items.map((item) => (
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
                <div className="mt-6 pt-4 border-t flex justify-between items-center font-bold text-lg">
                  <span>Total:</span>
                  <span>${getTotalPrice().toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Information */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Delivery Information</CardTitle>
                <CardDescription>Enter your shipping address.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" value={deliveryInfo.fullName} onChange={handleDeliveryInfoChange} required />
                  {deliveryErrors.fullName && <p className="text-red-500 text-sm mt-1">{deliveryErrors.fullName}</p>}
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" value={deliveryInfo.phone} onChange={handleDeliveryInfoChange} required />
                  {deliveryErrors.phone && <p className="text-red-500 text-sm mt-1">{deliveryErrors.phone}</p>}
                </div>
                <div>
                  <Label htmlFor="addressLine1">Address Line 1</Label>
                  <Input id="addressLine1" value={deliveryInfo.addressLine1} onChange={handleDeliveryInfoChange} required />
                  {deliveryErrors.addressLine1 && <p className="text-red-500 text-sm mt-1">{deliveryErrors.addressLine1}</p>}
                </div>
                <div>
                  <Label htmlFor="addressLine2">Address Line 2 (Optional)</Label>
                  <Input id="addressLine2" value={deliveryInfo.addressLine2} onChange={handleDeliveryInfoChange} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" value={deliveryInfo.city} onChange={handleDeliveryInfoChange} required />
                    {deliveryErrors.city && <p className="text-red-500 text-sm mt-1">{deliveryErrors.city}</p>}
                  </div>
                  <div>
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input id="postalCode" value={deliveryInfo.postalCode} onChange={handleDeliveryInfoChange} required />
                    {deliveryErrors.postalCode && <p className="text-red-500 text-sm mt-1">{deliveryErrors.postalCode}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Select your preferred payment option.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <RadioGroup value={paymentMethod} onValueChange={(value: 'qr' | 'card') => setPaymentMethod(value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card">Credit Card</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="qr" id="qr" />
                    <Label htmlFor="qr">KHQR Code (Simulated)</Label>
                  </div>
                </RadioGroup>

                {paymentMethod === 'card' && (
                  <div className="grid gap-4 mt-4">
                    <Input placeholder="Card Number" type="text" />
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="MM/YY" type="text" />
                      <Input placeholder="CVC" type="text" />
                    </div>
                    <Input placeholder="Cardholder Name" type="text" />
                  </div>
                )}

                {paymentMethod === 'qr' && (
                  <div className="flex flex-col items-center justify-center mt-4 p-4 border rounded-md bg-muted/20">
                    {isGeneratingQr ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Generating QR Code...</p>
                      </div>
                    ) : khqrError ? (
                      <div className="flex flex-col items-center gap-2 text-red-500">
                        <XCircle className="h-8 w-8" />
                        <p className="text-sm text-center">{khqrError}</p>
                        <Button variant="outline" onClick={handleGenerateKhqr} className="mt-2">
                          Retry QR Generation
                        </Button>
                      </div>
                    ) : qrCodeData ? (
                      <>
                        <p className="text-sm text-muted-foreground mb-2">Scan to Pay ${qrCodeData.amount.toFixed(2)}</p>
                        <Image
                          src={qrCodeData.qrCodeUrl || "/placeholder.svg"}
                          alt="KHQR Code"
                          width={200}
                          height={200}
                          className="rounded-md"
                        />
                        <p className="text-xs text-muted-foreground mt-2">
                          Transaction ID: {qrCodeData.transactionId}
                        </p>
                        <div className="mt-4 flex flex-col items-center gap-2">
                          {paymentStatus === 'PENDING' && (
                            <p className="text-orange-500 flex items-center gap-1">
                              <Loader2 className="h-4 w-4 animate-spin" /> Waiting for payment...
                            </p>
                          )}
                          {paymentStatus === 'SUCCESS' && (
                            <p className="text-green-500 flex items-center gap-1">
                              <CheckCircle className="h-4 w-4" /> Payment Successful!
                            </p>
                          )}
                          {paymentStatus === 'FAILED' && (
                            <p className="text-red-500 flex items-center gap-1">
                              <XCircle className="h-4 w-4" /> Payment Failed.
                            </p>
                          )}
                          <Button
                            onClick={handleCheckKhqrStatus}
                            disabled={isCheckingStatus || paymentStatus === 'SUCCESS'}
                            className="mt-2"
                          >
                            {isCheckingStatus ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin mr-2" /> Checking Status...
                              </>
                            ) : (
                              'Check Payment Status'
                            )}
                          </Button>
                        </div>
                      </>
                    ) : null}
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleConfirmOrder}
                  className="w-full"
                  size="lg"
                  disabled={paymentMethod === 'qr' && paymentStatus !== 'SUCCESS'}
                >
                  {paymentMethod === 'card' ? 'Confirm Order' : 'Waiting for QR Payment'}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
      <footer className="border-t py-6 px-4 md:px-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Moto Parts Shop. All rights reserved.
      </footer>
    </div>
  );
}
