import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

const normalizeCompanyInfo = response => {
    const payload = response?.data ?? response ?? {};
    const info = payload?.company_info ?? payload?.company ?? payload?.data ?? payload ?? {};

    return {
        company_phone_number: info?.company_phone_number ?? info?.phone_number ?? '',
        company_email: info?.company_email ?? info?.email ?? '',
        representative_phone_number: info?.representative_phone_number ?? '',
        representative_email: info?.representative_email ?? '',
    };
};

export const useCompanyInfo = () => {
    return useQuery({
        queryKey: ['api_client_company_info'],
        queryFn: async () => {
            const response = await apiCustomer.apiClientCompanyInfo();

            return normalizeCompanyInfo(response);
        },
        ...optionsQuery,
    });
};

export default useCompanyInfo;
