import PageLayout from '../components/PageLayout';

import Hero from './components/Hero';
import ProductTable from './components/ProductTable';

const ProductPage = () => {
  return (
    <PageLayout title="Khách hàng | Sản phẩm">
      <Hero />

      <div className="p-3">
        <ProductTable />
      </div>
    </PageLayout>
  );
};

export default ProductPage;
