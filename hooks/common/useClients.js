import apiComons from '@/Api/apiComon/apiComon'
import { optionsQuery } from '@/configs/optionsQuery'
import { useQuery } from '@tanstack/react-query'

const mapClientOption = (e) => ({
  label: e.name,
  value: e.id,
  code: e.code || '',
})

/// danh sách khách hàng đổ hết nhưng có ajax
export const useClientCombobox = (search) => {
  return useQuery({
    queryKey: ['api_client_combobox', search],
    queryFn: async () => {
      const { data } = await apiComons.apiSearchClient({
        params: {
          search: search ? search : '',
          limit: 0,
        },
      })
      return data?.clients?.map(mapClientOption) || []
    },
  })
}

export const useClientComboboxWithBranch = (search, branch_id) => {
  return useQuery({
    queryKey: ['api_client_combobox_with_branch', search, branch_id],
    queryFn: async () => {
      const { data } = await apiComons.apiSearchClientWithBranch({
        params: {
          search: search ? search : '',
          limit: 0,
          branch_ids: branch_id,
        },
      })
      return data?.clients?.map(mapClientOption) || []
    },
    enabled: !!branch_id,
    ...optionsQuery,
  })
}

/// danh sách khách hàng đổ hết nhưng không có ajax
export const useClientComboboxNoSearchToParams = (params) => {
  return useQuery({
    queryKey: ['api_client_combobox_no_search_to_params', { ...params }],
    queryFn: async () => {
      const { data } = await apiComons.apiSearchClient({
        params: {
          search: params?.search ?? params?.params?.search ?? '',
          limit: 0,
          ...(params?.params || params),
        },
      })
      return data?.clients?.map(mapClientOption) || []
    },
  })
}

// danh sách khách hàng đổ hết nhưng có chi nhánh mới hiện sử dụng trong form đơn hàng bán
export const useClientComboboxByBranch = (params) => {
  return useQuery({
    queryKey: ['api_search_clients_by_branch', { ...params }],
    queryFn: async () => {
      const { data } = await apiComons.apiSearchClient({ params })

      if (!params?.branch_id) return []

      return data?.clients?.map(mapClientOption) || []
    },
    ...optionsQuery,
  })
}

// danh sách khách hàng đổ theo chi nhánh sử dụng trong form phiếu giao hàng
export const useClientComboboxByFilterBranch = (id, params) => {
  return useQuery({
    queryKey: ['api_search_clients_by_branch_filter', { ...params }],
    queryFn: async () => {
      if (!id) return []
      const branchId = params?.['filter[branch_id]'] ?? id
      const { data } = await apiComons.apiSearchClient({
        params: {
          search: params?.search ?? '',
          limit: 0,
          branch_id: branchId,
        },
      })

      return data?.clients?.map(mapClientOption) || []
    },
    ...optionsQuery,
  })
}

// danh sách khách hàng đổ theo chi nhánh có id mới chạy sử dụng báo giá, trả lại hàng
export const useClientByBranch = (value, search) => {
  return useQuery({
    queryKey: ['api_client_by_branch', value, search],
    queryFn: async () => {
      const { data } = await apiComons.apiSearchClient({
        params: {
          branch_id: value != null ? value?.value : null,
          search: search ?? '',
          limit: 0,
        },
      })

      return data?.clients?.map(mapClientOption) || []
    },
    enabled: !!value,
    ...optionsQuery,
  })
}
