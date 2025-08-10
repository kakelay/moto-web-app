// Define the structure of a product from FakeStoreAPI
export interface FakeStoreProduct {
  id: number;
  title: string; // Maps to name
  price: number;
  description: string;
  category: string;
  image: string; // Maps to image
  rating: {
    rate: number;
    count: number;
  };
}

// FakeStoreAPI's /products endpoint directly returns an array of FakeStoreProduct
// No need for a wrapper interface like DummyJsonProductsResponse

// Define the simplified Product type for your application
export type Product = {
  id: string; // Convert number to string for consistency
  name: string; // Maps to title
  description: string;
  price: number;
  image: string; // Maps to image
  stock: number; // FakeStoreAPI doesn't have stock, so we'll default it or derive from rating.count
  category: string;
  rating: { // Added rating details to the Product type
    rate: number;
    count: number;
  };
};

// Define the CartItem type, extending Product
export type CartItem = Product & {
  quantity: number;
};

// New types for KHQR API simulation
export interface GenerateKhqrResponse {
  qrCodeUrl: string;
  transactionId: string;
  amount: number;
  currency: string;
  message: string;
}

export interface CheckKhqrStatusResponse {
  transactionId: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  message: string;
}

// New types for Delivery Flow
export interface DeliveryInfo {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string; // Optional
  city: string;
  postalCode: string;
}

export type OrderStatus = 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  items: CartItem[];
  totalPrice: number;
  deliveryInfo: DeliveryInfo;
  paymentMethod: 'card' | 'qr';
  paymentStatus: 'PENDING' | 'SUCCESS' | 'FAILED';
  orderStatus: OrderStatus; // Current delivery status
  trackingNumber: string; // New: Tracking number for the order
  createdAt: string;
  updatedAt: string;
}

// New types for Authentication and User Roles
export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  username: string;
  role: UserRole;
}

// NextAuth.js specific types (simplified for this example)
// You might want to extend these if you add more user data
import type { Session, User as NextAuthUser } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id?: string; // Add id to user in session
      name?: string | null;
      email?: string | null;
      image?: string | null;
    } & NextAuthUser;
  }
}
