import type { Order } from './types';

export type AdminOrder = Omit<Order, 'user_id'> & {
  user_id: string | null;
  payment_method: 'online' | 'cod';
  customer_email: string | null;
  customer_phone: string | null;
  shipping_address: {
    firstName?: string;
    lastName?: string;
    address?: string;
    apartment?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  } | null;
};

export const pendingStatuses = ['pending', 'confirmed', 'processing'];

const amount = new Intl.NumberFormat('en-LK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatLkr(value: number) {
  return `LKR ${amount.format(value)}`;
}
