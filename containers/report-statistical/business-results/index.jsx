import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { LayOutTableDynamic } from '@/components/UI/common/layout';
import useStatusExprired from '@/hooks/useStatusExprired';
import Head from 'next/head';
import React, { useMemo, useState } from 'react';
import { BusinessResultsTable } from './components/BusinessResultsTable.jsx';
import {
  BREADCRUMB_ITEMS,
  CURRENT_MONTH,
  CURRENT_QUARTER,
  CURRENT_YEAR,
  DEFAULT_BUSINESS_RESULTS_ROWS,
  DEFAULT_NUMBER_SETTINGS,
  REPORT_TITLE,
} from './constants.js';
import { useGetBusinessResults } from './hook/useBusinessResults.js';
import { calculatePeriodDates, mapApiResponseToTable } from './utils.js';

// TRANG BÁO CÁO KẾT QUẢ HOẠT ĐỘNG KINH DOANH
const BusinessResults = () => {
  const statusExprired = useStatusExprired();
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [periodType, setPeriodType] = useState('month'); // 'month' | 'quarter'
  const [selectedQuarter, setSelectedQuarter] = useState(CURRENT_QUARTER); // '1'..'4'
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH); // '1'..'12'

  // Tính toán tham số gọi API theo chuẩn ACCOUNTING_API_DOC(1).md
  const queryParams = useMemo(() => {
    return calculatePeriodDates(periodType, selectedYear, selectedMonth, selectedQuarter);
  }, [periodType, selectedYear, selectedMonth, selectedQuarter]);

  // Gọi API Báo cáo Kết quả Kinh doanh
  const { data: apiResponse, isFetching, isLoading } = useGetBusinessResults(queryParams);

  // Ghép dữ liệu API với cấu trúc bảng 19 chỉ tiêu
  const tableData = useMemo(() => {
    return mapApiResponseToTable(apiResponse, DEFAULT_BUSINESS_RESULTS_ROWS);
  }, [apiResponse]);

  // Tiêu đề phụ hiển thị kỳ báo cáo:
  // - Theo tháng: Năm 2026, tháng 11
  // - Theo quý: Năm 2026, quý III
  // - Theo năm: Năm 2026
  const periodLabel = useMemo(() => {
    if (periodType === 'year') {
      return `Năm ${selectedYear}`;
    }
    if (periodType === 'quarter') {
      const quarterRomanMap = { '1': 'I', '2': 'II', '3': 'III', '4': 'IV' };
      const roman = quarterRomanMap[selectedQuarter] || selectedQuarter;
      return `Năm ${selectedYear}, quý ${roman}`;
    }
    return `Năm ${selectedYear}, tháng ${selectedMonth}`;
  }, [selectedYear, periodType, selectedQuarter, selectedMonth]);

  return (
    <React.Fragment>
      <LayOutTableDynamic
        head={
          <Head>
            <title>{REPORT_TITLE}</title>
          </Head>
        }
        breadcrumb={
          <>
            {statusExprired ? (
              <EmptyExprired />
            ) : (
              <Breadcrumb
                items={BREADCRUMB_ITEMS}
                className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]'
              />
            )}
          </>
        }
        titleButton={
          <div className='w-full flex flex-col items-center justify-center mb-1'>
            <h2 className='text-title-section text-[#171717] capitalize font-semibold'>
              {REPORT_TITLE}
            </h2>
            <span className='text-[14px] 2xl:text-[15px] text-[#171717] font-semibold mt-1'>
              {periodLabel}
            </span>
          </div>
        }
        table={
          <div className='w-full h-full min-w-0 flex justify-center'>
            <BusinessResultsTable
              dataSeting={DEFAULT_NUMBER_SETTINGS}
              selectedYear={selectedYear}
              setSelectedYear={setSelectedYear}
              periodType={periodType}
              setPeriodType={setPeriodType}
              selectedQuarter={selectedQuarter}
              setSelectedQuarter={setSelectedQuarter}
              selectedMonth={selectedMonth}
              setSelectedMonth={setSelectedMonth}
              tableData={tableData}
              isFetching={isFetching}
              isLoading={isLoading}
            />
          </div>
        }
      />
    </React.Fragment>
  );
};

export default BusinessResults;
