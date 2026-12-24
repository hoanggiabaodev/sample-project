import { useMutation } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';

export const useUploadCustomerAvatar = () => {
    const mutation = useMutation({
        mutationFn: async file => {
            const formData = new FormData();
            formData.append('image', file);

            const response = await apiCustomer.apiClientUpdateProfile(formData);
            if (response?.isSuccess === false || response?.isSuccess === 0) {
                throw new Error(response?.message || 'Cập nhật ảnh đại diện thất bại');
            }
            return response;
        },
    });

    return {
        uploadAvatar: mutation.mutateAsync,
        isUploadingAvatar: mutation.isPending,
    };
};

export default useUploadCustomerAvatar;
