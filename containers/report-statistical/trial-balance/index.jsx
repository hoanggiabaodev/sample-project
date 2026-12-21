import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { LayOutTableDynamic } from '@/components/UI/common/layout';
import { useCategoryList } from '@/containers/settings/hooks/useCategory';
import useStatusExprired from '@/hooks/useStatusExprired';
import Head from 'next/head';
import React, { useMemo, useState } from 'react';
import { TrialBalanceTable } from './components/TrialBalanceTable.jsx';
import {
  BREADCRUMB_ITEMS,
  CURRENT_MONTH,
  CURRENT_QUARTER,
  CURRENT_YEAR,
  DEFAULT_NUMBER_SETTINGS,
  REPORT_TITLE,
} from './constants.js';

// Làm phẳng cây tài khoản từ /api_web/Api_cost/cost/ thành các dòng cho bảng
const flattenAccounts = (nodes = [], depth = 0) => {
  const rows = [];
  const sorted = [...nodes].sort((a, b) =>
    String(a?.code || '').localeCompare(String(b?.code || ''), 'vi', { numeric: true })
  );

  sorted.forEach(node => {
    const prefix = depth === 1 ? '- ' : depth >= 2 ? '+ ' : '';
    rows.push({
      id: node?.id ?? node?.code,
      code: node?.code || '',
      name: `${prefix}${node?.name || ''}`,
      level: depth,
      is_bold: depth === 0,
      is_italic: depth >= 2,
      opening_debit: Number(node?.opening_debit) || 0,
      opening_credit: Number(node?.opening_credit) || 0,
      period_debit: Number(node?.period_debit) || 0,
      period_credit: Number(node?.period_credit) || 0,
      ytd_debit: Number(node?.ytd_debit) || 0,
      ytd_credit: Number(node?.ytd_credit) || 0,
      closing_debit: Number(node?.closing_debit) || 0,
      closing_credit: Number(node?.closing_credit) || 0,
    });

    if (Array.isArray(node?.children) && node.children.length > 0) {
      rows.push(...flattenAccounts(node.children, depth + 1));
    }
  });

  return rows;
};

// TRANG BẢNG CÂN ĐỐI TÀI KHOẢN
const TrialBalance = () => {
  const statusExprired = useStatusExprired();
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [periodType, setPeriodType] = useState('month'); // 'month' | 'quarter' | 'year'
  const [selectedQuarter, setSelectedQuarter] = useState(CURRENT_QUARTER);
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH);

  // Lấy danh sách tài khoản từ API Hệ thống tài khoản
  const { data: accountResponse, isFetching, isLoading } = useCategoryList(
    '/api_web/Api_cost/cost/?csrf_protection=true',
    { search: '', limit: 1000, page: 1 }
  );

  const tableData = useMemo(() => {
    const rawList =
      accountResponse?.rResult ||
      accountResponse?.data?.rResult ||
      (Array.isArray(accountResponse?.data) ? accountResponse.data : []) ||
      [];
    return flattenAccounts(rawList);
  }, [accountResponse]);

  // Tổng cộng chỉ tính các tài khoản cấp 1 (level === 0) để tránh cộng trùng tài khoản con
  const totals = useMemo(() => {
    return tableData
      .filter(row => row.level === 0)
      .reduce(
        (acc, row) => ({
          opening_debit: acc.opening_debit + (Number(row.opening_debit) || 0),
          opening_credit: acc.opening_credit + (Number(row.opening_credit) || 0),
          period_debit: acc.period_debit + (Number(row.period_debit) || 0),
          period_credit: acc.period_credit + (Number(row.period_credit) || 0),
          ytd_debit: acc.ytd_debit + (Number(row.ytd_debit) || 0),
          ytd_credit: acc.ytd_credit + (Number(row.ytd_credit) || 0),
          closing_debit: acc.closing_debit + (Number(row.closing_debit) || 0),
          closing_credit: acc.closing_credit + (Number(row.closing_credit) || 0),
        }),
        {
          opening_debit: 0,
          opening_credit: 0,
          period_debit: 0,
          period_credit: 0,
          ytd_debit: 0,
          ytd_credit: 0,
          closing_debit: 0,
          closing_credit: 0,
        }
      );
  }, [tableData]);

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
            <TrialBalanceTable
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
              totals={totals}
              isFetching={isFetching}
              isLoading={isLoading}
            />
          </div>
        }
      />
    </React.Fragment>
  );
};

export default TrialBalance;

