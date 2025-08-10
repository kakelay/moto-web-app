"use client"

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Order } from './types';

interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, newStatus: Order['orderStatus']) => void;
  getOrderById: (orderId: string) => Order | undefined;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (order) => {
        set((state) => ({
          orders: [...state.orders, order],
        }));
      },
      updateOrderStatus: (orderId, newStatus) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, orderStatus: newStatus, updatedAt: new Date().toISOString() } : order
          ),
        }));
      },
      getOrderById: (orderId) => {
        return get().orders.find((order) => order.id === orderId);
      },
    }),
    {
      name: 'motorcycle-ecommerce-orders-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
