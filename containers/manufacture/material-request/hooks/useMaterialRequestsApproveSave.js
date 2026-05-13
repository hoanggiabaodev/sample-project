import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import useToast from "@/hooks/useToast";
import { useMutation } from "@tanstack/react-query";

export const useMaterialRequestsApproveSave = () => {
    const showToast = useToast();

    const mutation = useMutation({
        mutationFn: async ({ id, data }) => {
            return await apiMaterialRequest.approveMaterialRequest({ id, ...data });
        },
    });

    const onSave = async ({ id, data }) => {
        try {
            const res = await mutation.mutateAsync({ id, data });
            if (res?.isSuccess) {
                showToast("success", res?.message || "Duyệt thành công");
                return res;
            }
            showToast("error", res?.message || "Duyệt thất bại");
            return res;
        } catch (error) {
            showToast("error", error?.response?.data?.message || "Duyệt thất bại");
            throw error;
        }
    };

    return { onSave, isLoading: mutation.isPending };
};