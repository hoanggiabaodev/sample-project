import Head from 'next/head';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Header from './Header';
import Sidebar from './Sidebar';

const PageLayout = ({ title, children }) => {
  return (
    <> 
      <Head>
        <title>{title}</title>
        <meta
          name="description"
          content="Cổng khách hàng Viet Hung Auto - Theo dõi đơn hàng, công nợ và tiến độ giao hàng."
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title || 'Cổng khách hàng | Viet Hung Auto'} />
        <meta
          property="og:description"
          content="Theo dõi đơn hàng, công nợ và tiến độ giao hàng."
        />
        <meta property="og:image" content="/images/customer-portal-thumbnail.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title || 'Cổng khách hàng | Viet Hung Auto'} />
        <meta
          name="twitter:description"
          content="Theo dõi đơn hàng, công nợ và tiến độ giao hàng."
        />
        <meta name="twitter:image" content="/images/customer-portal-thumbnail.jpg" />
      </Head>

      <div className="flex h-full flex-col bg-[#F5F9FD] text-[#102A56]">
        <div className="flex min-h-0 flex-1">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col">
            <Header />

            <Customscrollbar
              className="min-w-0 flex-1 min-h-0"
              fullHeight
            >
              {children}
            </Customscrollbar>
          </div>
        </div>
      </div>
    </>
  );
};

export default PageLayout;