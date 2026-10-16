import PageLayout from '../components/PageLayout';
import { DebtProvider } from './context/DebtContext';
import { useClientDebts } from './hooks/useClientDebts';
import Hero from './components/Hero';
import StatsCards from './components/StatsCards';
import DebtBarChart from './components/DebtBarChart';
import DebtPieChart from './components/DebtPieChart';
import PaymentProgress from './components/PaymentProgress';
import DebtList from './components/DebtList';
import PaymentHistory from './components/PaymentHistory';

const Debt = () => {
  const { data, isLoading } = useClientDebts();

  return (
    <PageLayout title="Khách hàng | Công nợ">
      <DebtProvider value={{ debt: data, isLoading }}>
        <Hero />

        <div className="p-3">
          <StatsCards />

          <div className="mt-2 grid grid-cols-[1.55fr_1fr_0.78fr] gap-2">
            <DebtBarChart />
            <DebtPieChart />
            <PaymentProgress />
          </div>

          <div className="w-full overflow-x-auto">
            <div className="mt-2 grid min-w-[1000px] grid-cols-[minmax(0,1fr)_320px] gap-2 2xl:grid-cols-[minmax(0,1fr)_360px]">
              <DebtList />
              <PaymentHistory />
            </div>
          </div>
        </div>
      </DebtProvider>
    </PageLayout>
  );
};

export default Debt;
