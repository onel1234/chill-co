import AdminPanelClient from '@/components/AdminPanelClient';
import TopNavBar from '@/components/TopNavBar';
import Footer from '@/components/Footer';
import { adminAccess, visibleOrders } from '@/lib/adminOrders';
import { paymentDatabase } from '@/lib/paymentDatabase';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Admin Panel | Chill Co.',
  description: 'Manage store orders and settings.',
};

export default async function AdminPage() {
  const access = await adminAccess();
  if (access === 'anonymous') redirect('/account/login');
  if (access !== 'admin') redirect('/');

  const db = await paymentDatabase();
  const { data: orders, error } = await db
    .from('orders')
    .select('id,user_id,status,created_at,customer_email,customer_phone,shipping_address,payment_method,subtotal,shipping,total,order_items!inner(*)')
    .or(visibleOrders)
    .order('created_at', { ascending: false });
  if (error) throw error;

  return (
    <>
      <TopNavBar />
      <AdminPanelClient initialOrders={orders || []} />
      <Footer />
    </>
  );
}
