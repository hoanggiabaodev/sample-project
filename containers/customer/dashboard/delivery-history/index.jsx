import PageLayout from '../components/PageLayout';

import Hero from './components/Hero';
import DeliveryHistoryTable from './components/DeliveryHistoryTable';

const DeliveryHistoryPage = () => {
  return (
    <PageLayout title="Khách hàng | Lịch sử giao hàng">
      <Hero />

      <div className="p-3">
        <DeliveryHistoryTable />
      </div>
    </PageLayout>
  );
};

export default DeliveryHistoryPage;