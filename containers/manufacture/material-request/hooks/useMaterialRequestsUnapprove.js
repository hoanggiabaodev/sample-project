import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import useToast from "@/hooks/useToast";
import { useMutation } from "@tanstack/react-query";

export const useMaterialRequestsUnapprove = () => {
    const showToast = useToast();

    const mutation = useMutation({
        mutationFn: async ({ id }) => {
            return await apiMaterialRequest.unapproveMaterialRequest({ id });
        },
    });

    const onUnapprove = async ({ id }) => {
        try {
            const res = await mutation.mutateAsync({ id });
            if (res?.isSuccess) {
                showToast("success", res?.message || "Bỏ duyệt thành công");
                return res;
            }
            showToast("error", res?.message || "Bỏ duyệt thất bại");
            return res;
        } catch (error) {
            showToast("error", error?.response?.data?.message || "Bỏ duyệt thất bại");
            throw error;
        }
    };

    return { onUnapprove, isLoading: mutation.isPending };
};
