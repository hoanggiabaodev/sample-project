import PageLayout from '../components/PageLayout';
import DeliverySlipTable from './components/DeliverySlipTable';
import Hero from './components/Hero';

const MyOrders = () => {
  return (
    <PageLayout title="Khách hàng | Đơn hàng của tôi">
      <Hero />

      <div className="p-3">
        <DeliverySlipTable />
      </div>
    </PageLayout>
  );
};

export default MyOrders;