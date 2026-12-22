import apiProductionsOrders from "@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders";
import apiProducts from "@/Api/apiProducts/products/apiProducts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useSearchItemsVariants = () => {
  const mutation = useMutation({
    mutationFn: async data => {
      const response = await apiProducts.apiSearchItemsVariants({ data });
      return response; 
    },
    onError: error => {
      console.error("Lỗi khi tìm kiếm nguyên vật liệu:", error);
      throw error;
    },
  });

  const onSubmit = async data => {
    try {
      return await mutation.mutateAsync(data);
    } catch (error) {
      throw error;
    }
  };

  return {
    onSubmit,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data,
  };
};

export const useRowItem = () => {
  const mutation = useMutation({
    mutationFn: async data => {
      const response = await apiProducts.apiRowItem({ data });
      return response;
    },
    onError: error => {
      console.error("Lỗi khi lấy đơn vị tính:", error);
      throw error;
    },
  });

  const onSubmit = async data => {
    try {
      return await mutation.mutateAsync(data);
    } catch (error) {
      throw error;
    }
  };

  return {
    onSubmit,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data,
  };
};

export const useSelectableItems = () => {
  const mutation = useMutation({
    mutationFn: async data => {
      const response = await apiProductionsOrders.apiSelectableItems(data);
      return response;
    },
    onError: error => {
      console.error("Lỗi khi lấy thông tin NVL cần đổi:", error);
      throw error;
    },
  });

  const onSubmit = async data => {
    try {
      return await mutation.mutateAsync(data);
    } catch (error) {
      throw error;
    }
  };

  return {
    onSubmit,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data,
  };
};

export const useChangeMaterial = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async data => {
      const response = await apiProductionsOrders.apiChangeMaterial(data);
      return response;
    },
    onSuccess: (data, variables) => {
      if (data && (data.isSuccess === 1 || data.isSuccess === true)) {
        queryClient.invalidateQueries({
          queryKey: ["apiListBomProductPlan"],
          exact: false,
        });
      }
      return data;
    },
    onError: error => {
      console.error("Lỗi khi thay thế NVL:", error);
      throw error;
    },
  });

  const onSubmit = async data => {
    try {
      return await mutation.mutateAsync(data);
    } catch (error) {
      throw error;
    }
  };

  return {
    onSubmit,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data,
  };
};