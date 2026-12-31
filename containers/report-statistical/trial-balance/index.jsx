import apiReport from '@/Api/apiReport-Statistical/apiReport';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { LayOutTableDynamic } from '@/components/UI/common/layout';
import { optionsQuery } from '@/configs/optionsQuery';
import useStatusExprired from '@/hooks/useStatusExprired';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { TrialBalanceTable } from './components/TrialBalanceTable.jsx';
import {
  BREADCRUMB_ITEMS,
  DEFAULT_NUMBER_SETTINGS,
  REPORT_TITLE,
} from './constants.js';

const getDefaultDateRange = () => ({
  startDate: dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
  endDate: dayjs().format('YYYY-MM-DD'),
});

// TRANG BẢNG CÂN ĐỐI TÀI KHOẢN
const TrialBalance = () => {
  const router = useRouter();
  const statusExprired = useStatusExprired();
  const [dateRange, setDateRange] = useState(getDefaultDateRange);

  const authState = useSelector(state => state.auth);
  const { is_admin: role, permissions_current: auth } = authState || {};
  const hasLoadedAuth = Boolean(
    authState && (role !== undefined || (auth && Object.keys(auth).length > 0))
  );
  const checkView = Boolean(
    role ||
      (auth &&
        Object.values(auth).some(
          item => item?.module === 'report_trial_balance' && Number(item?.is_view) === 1
        ))
  );

  useEffect(() => {
    if (hasLoadedAuth && !checkView) {
      router.replace('/error/403');
    }
  }, [hasLoadedAuth, checkView, router]);

  const {
    data: reportResponse,
    isFetching,
    isLoading,
  } = useQuery({
    queryKey: ['api_report_trial_balance', dateRange?.startDate, dateRange?.endDate],
    queryFn: () =>
      apiReport.apiGetTrialBalance({
        params: {
          from_date: dateRange?.startDate || undefined,
          to_date: dateRange?.endDate || undefined,
        },
      }),
    enabled: Boolean(checkView && dateRange?.startDate && dateRange?.endDate),
    ...optionsQuery,
  });

  const reportData = reportResponse?.data || {};

  const tableData = useMemo(() => {
    const rawItems = Array.isArray(reportData?.items) ? reportData.items : [];
    return rawItems.map((item, idx) => ({
      id: item?.account_code || idx,
      code: item?.account_code || '',
      name: item?.account_name || '',
      level: Math.max(0, Number(item?.level ?? 1) - 1),
      is_bold: Boolean(item?.is_bold),
      is_italic: Boolean(item?.is_italic),
      opening_debit: Number(item?.opening_debit) || 0,
      opening_credit: Number(item?.opening_credit) || 0,
      period_debit: Number(item?.period_debit) || 0,
      period_credit: Number(item?.period_credit) || 0,
      accumulated_debit: Number(item?.accumulated_debit ?? item?.ytd_debit) || 0,
      accumulated_credit: Number(item?.accumulated_credit ?? item?.ytd_credit) || 0,
      closing_debit: Number(item?.closing_debit) || 0,
      closing_credit: Number(item?.closing_credit) || 0,
    }));
  }, [reportData]);

  const totals = useMemo(() => {
    const summary = reportData?.summary;
    if (summary) {
      return {
        opening_debit: Number(summary.opening_debit) || 0,
        opening_credit: Number(summary.opening_credit) || 0,
        period_debit: Number(summary.period_debit) || 0,
        period_credit: Number(summary.period_credit) || 0,
        accumulated_debit: Number(summary.accumulated_debit ?? summary.ytd_debit) || 0,
        accumulated_credit: Number(summary.accumulated_credit ?? summary.ytd_credit) || 0,
        closing_debit: Number(summary.closing_debit) || 0,
        closing_credit: Number(summary.closing_credit) || 0,
      };
    }

    return tableData
      .filter(row => row.level === 0)
      .reduce(
        (acc, row) => ({
          opening_debit: acc.opening_debit + (Number(row.opening_debit) || 0),
          opening_credit: acc.opening_credit + (Number(row.opening_credit) || 0),
          period_debit: acc.period_debit + (Number(row.period_debit) || 0),
          period_credit: acc.period_credit + (Number(row.period_credit) || 0),
          accumulated_debit: acc.accumulated_debit + (Number(row.accumulated_debit) || 0),
          accumulated_credit: acc.accumulated_credit + (Number(row.accumulated_credit) || 0),
          closing_debit: acc.closing_debit + (Number(row.closing_debit) || 0),
          closing_credit: acc.closing_credit + (Number(row.closing_credit) || 0),
        }),
        {
          opening_debit: 0,
          opening_credit: 0,
          period_debit: 0,
          period_credit: 0,
          accumulated_debit: 0,
          accumulated_credit: 0,
          closing_debit: 0,
          closing_credit: 0,
        }
      );
  }, [reportData, tableData]);

  const periodLabel = useMemo(() => {
    if (reportData?.period_label) return reportData.period_label;
    const fromText = dateRange?.startDate ? dayjs(dateRange.startDate).format('DD/MM/YYYY') : '-';
    const toText = dateRange?.endDate ? dayjs(dateRange.endDate).format('DD/MM/YYYY') : '-';
    return `Từ ngày ${fromText} đến ngày ${toText}`;
  }, [reportData?.period_label, dateRange]);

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
              {reportData?.report_title || REPORT_TITLE}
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
              dateRange={dateRange}
              onDateChange={val => {
                if (val?.startDate && val?.endDate) {
                  setDateRange({
                    startDate: val.startDate,
                    endDate: val.endDate,
                  });
                }
              }}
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
