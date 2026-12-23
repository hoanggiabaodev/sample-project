import { useClientCombobox } from '@/hooks/common/useClients';
import { searchWithoutDiacritics } from '@/utils/helpers/stringHelper';
import { debounce } from 'lodash';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useOrderBomCalculate } from './useOrderBomCalculate';
import { useOrderBomOrderItems } from './useOrderBomOrderItems';
import { useOrderBomOrders } from './useOrderBomOrders';

const getCustomerKey = o =>
  o?.customer_id != null ? String(o.customer_id) : String(o?.customer_name || '');

const parseQueryIds = value => {
  if (value == null) return [];
  const list = Array.isArray(value) ? value : [value];
  return Array.from(
    new Set(
      list
        .flatMap(v => String(v).split(','))
        .map(v => v.trim())
        .filter(Boolean)
    )
  );
};

export const useOrderBom = initialTab => {
  const router = useRouter();
  const appliedQueryRef = useRef('');
  const [limit, setLimit] = useState(15);
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [itemSearch, setItemSearch] = useState('');
  const [orderItemSearch, setOrderItemSearch] = useState('');
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);
  const [orderComboboxSearch, setOrderComboboxSearch] = useState('');
  const [customerComboboxSearch, setCustomerComboboxSearch] = useState('');
  const [orderSelectCache, setOrderSelectCache] = useState({});
  const [selectedCustomers, setSelectedCustomers] = useState([]);

  const handleCustomerComboboxSearch = useMemo(
    () =>
      debounce(val => {
        setCustomerComboboxSearch(val || '');
      }, 300),
    []
  );

  const handleOrderComboboxSearch = useMemo(
    () =>
      debounce(val => {
        setOrderComboboxSearch(val || '');
      }, 300),
    []
  );

  const handleOrderItemSearch = useMemo(
    () =>
      debounce(val => {
        setOrderItemSearch(val || '');
      }, 300),
    []
  );

  const handleOrderSearchChange = useMemo(
    () =>
      debounce(e => {
        setOrderSearch(e?.target?.value || '');
      }, 300),
    []
  );

  const handleItemSearchChange = useMemo(
    () =>
      debounce(e => {
        setItemSearch(e?.target?.value || '');
      }, 300),
    []
  );

  const selectedCustomerKeys = useMemo(
    () => new Set(selectedCustomers.map(c => String(c?.value ?? c))),
    [selectedCustomers]
  );

  const selectedCustomerIdParam = useMemo(() => {
    const ids = Array.from(selectedCustomerKeys).filter(Boolean);
    return ids.length > 0 ? ids.join(',') : undefined;
  }, [selectedCustomerKeys]);

  // 1. Lấy danh sách đơn hàng bán chưa duyệt
  const { data: ordersRes, isLoading: isLoadingOrders } = useOrderBomOrders({
    limit,
    search: orderSearch,
    customerId: selectedCustomerIdParam,
  });

  const rawOrders = ordersRes?.data?.orders || [];
  const totalOrders = Number(ordersRes?.data?.countAll || 0);

  // 1.0 Combobox khách hàng gọi API search (hỗ trợ tìm theo mã khách hàng)
  const { data: apiCustomerOptions = [] } = useClientCombobox(customerComboboxSearch);

  const customerComboboxOptions = useMemo(() => {
    return apiCustomerOptions.map(c => ({
      value: String(c?.value ?? ''),
      label: c?.label || '',
      code: c?.code || '',
    }));
  }, [apiCustomerOptions]);

  const orders = useMemo(() => {
    if (selectedCustomerKeys.size === 0) return rawOrders;
    return rawOrders.filter(o => selectedCustomerKeys.has(getCustomerKey(o)));
  }, [rawOrders, selectedCustomerKeys]);

  // 1.1 Combobox chọn đơn hàng gọi API search theo keyword & khách hàng đang chọn
  const { data: orderComboboxRes } = useOrderBomOrders({
    limit: 50,
    search: orderComboboxSearch,
    customerId: selectedCustomerIdParam,
  });

  const orderComboboxOptions = useMemo(() => {
    const list = orderComboboxRes?.data?.orders || [];
    return list.map(o => ({
      value: String(o.id),
      label: o.reference_no,
      raw: o,
    }));
  }, [orderComboboxRes]);

  const handleSelectOrders = val => {
    const options = val || [];
    setSelectedOrderIds(options.map(o => String(o?.value ?? o)));
    setOrderSelectCache(prev => {
      const next = { ...prev };
      options.forEach(o => {
        if (o?.value !== undefined) next[String(o.value)] = o;
      });
      return next;
    });
  };

  // Hỗ trợ param URL: customer_id, order_id, order_ids
  useEffect(() => {
    if (!router.isReady) return;
    const { customer_id: customerId, order_id: orderId, order_ids: orderIds } = router.query || {};
    const queryKey = JSON.stringify({ customerId, orderId, orderIds });
    if (appliedQueryRef.current === queryKey) return;
    appliedQueryRef.current = queryKey;

    const customerKeys = parseQueryIds(customerId);
    if (customerKeys.length > 0) {
      setSelectedCustomers(
        customerKeys.map(customerKey => {
          const matchedOrder = rawOrders.find(o => String(o.customer_id) === customerKey);
          return (
            customerComboboxOptions.find(o => String(o.value) === customerKey) ||
            (matchedOrder
              ? {
                  value: customerKey,
                  label: matchedOrder.customer_name || customerKey,
                  raw: matchedOrder,
                }
              : { value: customerKey, label: customerKey })
          );
        })
      );
    }

    const ids = Array.from(new Set([...parseQueryIds(orderIds), ...parseQueryIds(orderId)]));
    if (ids.length > 0) {
      setSelectedOrderIds(ids);
      setOrderSelectCache(prev => {
        const next = { ...prev };
        ids.forEach(id => {
          const found = rawOrders.find(o => String(o.id) === id);
          if (found) next[id] = { value: id, label: found.reference_no, raw: found };
        });
        return next;
      });
    }
  }, [router.isReady, router.query, rawOrders, customerComboboxOptions]);

  // Cập nhật lại label khách hàng sau khi danh sách đơn hàng tải xong
  useEffect(() => {
    if (selectedCustomers.length === 0) return;
    const hasUnresolved = selectedCustomers.some(
      c => String(c?.label) === String(c?.value ?? c)
    );
    if (!hasUnresolved) return;
    const next = selectedCustomers.map(c => {
      const key = String(c?.value ?? c);
      if (String(c?.label) !== key) return c;
      const matched = customerComboboxOptions.find(o => String(o.value) === key);
      return matched || c;
    });
    setSelectedCustomers(next);
  }, [customerComboboxOptions, selectedCustomers]);

  const orderSelectValue = useMemo(
    () =>
      selectedOrderIds.map(id => {
        if (orderSelectCache[id]) return orderSelectCache[id];
        const fromList = orders.find(o => String(o.id) === id);
        if (fromList) return { value: id, label: fromList.reference_no, raw: fromList };
        return { value: id, label: id };
      }),
    [selectedOrderIds, orderSelectCache, orders]
  );

  // 2. Tính định mức BOM & tồn kho theo các đơn hàng đã chọn
  const {
    data: calcRes,
    isLoading: isCalculating,
    isFetching: isFetchingCalc,
  } = useOrderBomCalculate({ selectedOrderIds, selectedOrderItems });

  const materials = calcRes?.data?.materials || [];
  const semiProducts = calcRes?.data?.semi_products || [];
  const summaryData = calcRes?.data?.summary || {};
  const currentSummary =
    (activeTab?.id === 'materials' ? summaryData?.materials : summaryData?.semi_products) || {};

  // 3. Combobox mặt hàng theo các đơn hàng đã chọn
  const { options: orderItemOptions } = useOrderBomOrderItems({
    selectedOrderIds,
    search: orderItemSearch,
  });

  const currentList = activeTab?.id === 'materials' ? materials : semiProducts;

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim();
    if (!q) return currentList;
    return currentList.filter(
      item =>
        searchWithoutDiacritics(String(item?.item_code || ''), q) ||
        searchWithoutDiacritics(String(item?.item_name || ''), q)
    );
  }, [currentList, itemSearch]);

  const allSelected =
    orders.length > 0 && orders.every(o => selectedOrderIds.includes(String(o.id)));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(orders.map(o => String(o.id)));
    }
  };

  const toggleSelectOrder = id => {
    const strId = String(id);
    setSelectedOrderIds(prev =>
      prev.includes(strId) ? prev.filter(item => item !== strId) : [...prev, strId]
    );
  };

  return {
    limit,
    setLimit,
    orderSearch,
    handleOrderSearchChange,
    selectedOrderIds,
    activeTab,
    setActiveTab,
    itemSearch,
    handleItemSearchChange,
    selectedOrderItems,
    setSelectedOrderItems,
    handleOrderItemSearch,
    orders,
    totalOrders,
    isLoadingOrders,
    isCalculating,
    isFetchingCalc,
    currentSummary,
    orderItemOptions,
    filteredItems,
    allSelected,
    toggleSelectAll,
    toggleSelectOrder,
    orderComboboxOptions,
    handleOrderComboboxSearch,
    orderSelectValue,
    handleSelectOrders,
    selectedCustomers,
    setSelectedCustomers,
    customerComboboxOptions,
    handleCustomerComboboxSearch,
  };
};
