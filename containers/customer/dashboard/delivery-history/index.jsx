import PageLayout from '../components/PageLayout';

import Hero from './components/Hero';
import DeliveryHistoryTable from './components/DeliveryHistoryTable';

const DeliveryHistoryPage = () => {
  return (
    <PageLayout title="Khách hàng | Lịch sử giao hàng">
      <div className="flex h-full min-h-0 flex-col">
        <Hero />

        <div className="min-h-0 flex-1 p-3">
          <DeliveryHistoryTable />
        </div>
      </div>
    </PageLayout>
  );
};

export default DeliveryHistoryPage;