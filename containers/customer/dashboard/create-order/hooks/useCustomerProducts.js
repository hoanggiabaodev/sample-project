import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

const DEFAULT_LIMIT = 15;

const normalizeProductList = payload => {
  if (!payload) return [];

  if (Array.isArray(payload)) return payload;

  const direct =
    payload?.products ??
    payload?.items ??
    payload?.list ??
    payload?.result ??
    payload?.rResult ??
    payload?.data;
  if (Array.isArray(direct)) return direct;

  if (direct && typeof direct === 'object') {
    const nested =
      direct?.products ??
      direct?.items ??
      direct?.list ??
      direct?.result ??
      direct?.rResult;
    if (Array.isArray(nested)) return nested;
  }

  return [];
};

export const useCustomerProducts = (search, price_list_id) => {
  const query = useInfiniteQuery({
    queryKey: ['api_client_products', search ?? '', price_list_id ?? 0],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await apiCustomer.apiCustomerSearchProducts({
        search: search ?? '',
        page: pageParam,
        limit: DEFAULT_LIMIT,
        ...(price_list_id ? { price_list_id } : {}),
      });
      const payload = response?.data ?? response;

      return {
        products: normalizeProductList(payload),
        page: Number(payload?.page ?? response?.page ?? pageParam),
        limit: Number(payload?.limit ?? response?.limit ?? DEFAULT_LIMIT),
        hasNext: Boolean(
          payload?.has_next ??
          response?.has_next ??
          payload?.next ??
          response?.next ??
          false
        ),
      };
    },
    initialPageParam: 1,
    getNextPageParam: lastPage =>
      lastPage?.hasNext ? Number(lastPage?.page ?? 1) + 1 : undefined,
    ...optionsQuery,
  });

  const products = useMemo(
    () => query.data?.pages?.flatMap(page => page.products ?? []) ?? [],
    [query.data]
  );

  return { ...query, products };
};

export default useCustomerProducts;
