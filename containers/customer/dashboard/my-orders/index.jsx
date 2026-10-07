import PageLayout from '../components/PageLayout';
import Hero from './components/Hero';
import OrdersTable from './components/OrdersTable';

const MyOrders = () => {
  return (
    <PageLayout title="Khách hàng | Đơn hàng của tôi">
      <div className="flex h-full min-h-0 flex-col">
        <Hero />

        <div className="min-h-0 flex-1 p-3">
          <OrdersTable />
        </div>
      </div>
    </PageLayout>
  );
};

export default MyOrders;