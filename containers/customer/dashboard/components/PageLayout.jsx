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