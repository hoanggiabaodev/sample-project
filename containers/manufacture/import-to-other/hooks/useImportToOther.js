import apiImportToOther from '@/Api/apiManufacture/warehouse/importToOther/apiImportToOther';
import apiSalesOrder from '@/Api/apiSalesExportProduct/salesOrder/apiSalesOrder';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useImportToOtherList = (params = {}) => {
  return useQuery({
    queryKey: ['api_import_to_other_list', params],
    queryFn: async () => {
      return await apiImportToOther.apiList(params);
    },
    keepPreviousData: true,
  });
};

export const useImportToOtherCounts = (params = {}) => {
  return useQuery({
    queryKey: ['api_import_to_other_counts', params],
    queryFn: async () => {
      return await apiImportToOther.apiCounts(params);
    },
    keepPreviousData: true,
  });
};

export const useImportToOtherDetail = (enabled, id) => {
  return useQuery({
    queryKey: ['api_import_to_other_detail', id],
    queryFn: async () => {
      const res = await apiImportToOther.apiDetail(id);
      return res?.data ?? res;
    },
    enabled: Boolean(enabled && id),
  });
};

export const useImportToOtherItems = (idBranch, search = '') => {
  return useQuery({
    queryKey: ['api_import_to_other_items', idBranch?.value, search],
    queryFn: async () => {
      const form = new FormData();
      if (idBranch?.value != null) {
        form.append('branch_id[0]', idBranch.value);
      }
      if (search?.trim()) {
        form.append('term', search.trim());
      }
      const res = await apiSalesOrder.apiItems({ data: form });
      const list = res?.data?.result || res?.result || [];
      return list.map(e => ({
        label: `${e.name || e.full_name || ''} ${e.code || ''} ${e.product_variation || ''}`,
        value: e.id ?? e.item_id,
        e: {
          ...e,
          name: e.name || e.full_name || '',
          unit_name: e.unit_name || e.unit || '',
        },
      }));
    },
    enabled: Boolean(idBranch?.value),
  });
};

export const useImportToOtherSave = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ data, id }) => {
      return await apiImportToOther.apiSave(data, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api_import_to_other_list'] });
      queryClient.invalidateQueries({ queryKey: ['api_import_to_other_counts'] });
      queryClient.invalidateQueries({ queryKey: ['api_import_to_other_detail'] });
    },
  });
};

export const useImportToOtherConfirmWarehouse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async data => {
      return await apiImportToOther.apiConfirmWarehouse(data);
    },
    onSuccess: res => {
      if (res?.result === 1 || res?.isSuccess === 1) {
        queryClient.invalidateQueries({ queryKey: ['api_import_to_other_list'] });
        queryClient.invalidateQueries({ queryKey: ['api_import_to_other_counts'] });
        queryClient.invalidateQueries({ queryKey: ['api_import_to_other_detail'] });
      }
    },
  });
};

export const useImportToOtherImportItems = () => {
  return useMutation({
    mutationFn: async formData => {
      return await apiImportToOther.apiImportItems(formData);
    },
  });
};

