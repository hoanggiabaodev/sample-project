import apiReport from '@/Api/apiReport-Statistical/apiReport';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { LayOutTableDynamic } from '@/components/UI/common/layout';
import { optionsQuery } from '@/configs/optionsQuery';
import useStatusExprired from '@/hooks/useStatusExprired';
import { useQuery } from '@tanstack/react-query';
import Head from 'next/head';
import React, { useMemo, useState } from 'react';
import { BalanceSheetTable } from './components/BalanceSheetTable.jsx';
import {
  BREADCRUMB_ITEMS,
  CURRENT_MONTH,
  CURRENT_QUARTER,
  CURRENT_YEAR,
  DEFAULT_NUMBER_SETTINGS,
  REPORT_TITLE,
} from './constants.js';

// TRANG BẢNG CÂN ĐỐI KẾ TOÁN
const BalanceSheet = () => {
  const statusExprired = useStatusExprired();
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [periodType, setPeriodType] = useState('month'); // 'month' | 'quarter' | 'year'
  const [selectedQuarter, setSelectedQuarter] = useState(CURRENT_QUARTER); // '1'..'4'
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH); // '1'..'12'

  const queryParams = useMemo(() => {
    const params = {
      filter_type: periodType,
      year: selectedYear,
    };
    if (periodType === 'month') {
      params.month = selectedMonth;
    } else if (periodType === 'quarter') {
      params.quarter = selectedQuarter;
    }
    return params;
  }, [periodType, selectedYear, selectedMonth, selectedQuarter]);

  const { data: balanceSheetRes, isLoading, isFetching } = useQuery({
    queryKey: ['api_balance_sheet', queryParams],
    queryFn: () => apiReport.apiGetBalanceSheet({ params: queryParams }),
    ...optionsQuery,
  });

  const tableData = useMemo(() => {
    const items = balanceSheetRes?.data?.items;
    if (!Array.isArray(items)) return [];
    return items.map((item, idx) => ({
      id: item.index ?? `${item.code || 'row'}-${idx}`,
      label: item.name || '',
      code: item.code || '',
      explanation: item.notes || '',
      bold: Boolean(item.is_bold),
      italic: Boolean(item.is_italic),
      sub: item.level === 1,
      sub2: item.level >= 2,
      ending: item.closing_balance,
      beginning: item.opening_balance,
    }));
  }, [balanceSheetRes]);

  // Tiêu đề phụ hiển thị kỳ báo cáo:
  // - Theo tháng: Năm 2026, tháng 11
  // - Theo quý: Năm 2026, quý III
  // - Theo năm: Năm 2026
  const periodLabel = useMemo(() => {
    if (balanceSheetRes?.data?.period_label) {
      return balanceSheetRes.data.period_label;
    }
    if (periodType === 'year') {
      return `Năm ${selectedYear}`;
    }
    if (periodType === 'quarter') {
      const quarterRomanMap = { '1': 'I', '2': 'II', '3': 'III', '4': 'IV' };
      const roman = quarterRomanMap[selectedQuarter] || selectedQuarter;
      return `Năm ${selectedYear}, quý ${roman}`;
    }
    return `Năm ${selectedYear}, tháng ${selectedMonth}`;
  }, [balanceSheetRes, selectedYear, periodType, selectedQuarter, selectedMonth]);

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
            <BalanceSheetTable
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
              isLoading={isLoading}
              isFetching={isFetching}
            />
          </div>
        }
      />
    </React.Fragment>
  );
};

export default BalanceSheet;
