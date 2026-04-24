import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useMaterialRequestsApproveSave = ({ onSuccess, onError } = {}) => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, data }) => {
      await apiMaterialRequest.approveMaterialRequest(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["material-requests"] });
      onSuccess?.();
    },
    onError: error => {
      onError?.(error);
    },
  });

  return mutation;
};