import Head from 'next/head';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Header from './Header';
import Sidebar from './Sidebar';

const PageLayout = ({ title, children }) => {
  return (
    <>
      <Head>
        <title>{title}</title>
      </Head>

      <div className="flex h-full flex-col bg-[#F5F9FD] text-[#102A56]">
        <Header />

        <div className="flex min-h-0 flex-1">
          <Sidebar />

          <Customscrollbar className="min-w-0 flex-1">
            {children}
          </Customscrollbar>
        </div>
      </div>
    </>
  );
};

export default PageLayout;