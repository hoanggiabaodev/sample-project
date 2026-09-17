import apiProductionPlan from "@/Api/apiManufacture/manufacture/productionPlan/apiProductionPlan";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useSaveMaterialVariationStatus = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async data => {
      const response = await apiProductionPlan.apiSaveMaterialVariationStatus(data);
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
      console.error("Lỗi khi cập nhật trạng thái sử dụng nguyên vật liệu:", error);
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