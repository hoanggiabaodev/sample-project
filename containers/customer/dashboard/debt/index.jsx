import PageLayout from '../components/PageLayout';
import Hero from './components/Hero';
import StatsCards from './components/StatsCards';
import DebtBarChart from './components/DebtBarChart';
import DebtPieChart from './components/DebtPieChart';
import PaymentProgress from './components/PaymentProgress';
import DebtList from './components/DebtList';
import PaymentHistory from './components/PaymentHistory';

const Debt = () => {
  return (
    <PageLayout title="Khách hàng | Công nợ">
      <Hero />

      <div className="p-3">
        <StatsCards />

        <div className="mt-2 grid grid-cols-1 gap-2 xl:grid-cols-[1.55fr_1fr_0.78fr]">
          <DebtBarChart />
          <DebtPieChart />
          <PaymentProgress />
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 xl:grid-cols-[1fr_320px]">
          <DebtList />
          <PaymentHistory />
        </div>
      </div>
    </PageLayout>
  );
};

export default Debt;