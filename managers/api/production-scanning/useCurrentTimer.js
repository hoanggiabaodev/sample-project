import { useQuery } from '@tanstack/react-query';
import apiProductionScanning from '@/Api/apiManufacture/manufacture/productionScanning/apiProductionScanning';

/**
 * Hook để lấy công đoạn/bấm giờ hiện tại
 * @param {Object} params - Query params
 * @param {number} params.staff_id - ID nhân viên
 * @param {number} params.stage_id - ID công đoạn
 * @param {Object} [options] - React Query options
 * @returns {Object} useQuery result object
 * @example
 * const { data, isLoading, error } = useCurrentTimer({
 *   staff_id: 5,
 *   stage_id: 11
 * });
 */
export const useCurrentTimer = (params = {}, options = {}) => {
    const { staff_id, stage_id } = params;

    return useQuery({
        queryKey: ['current-timer', staff_id, stage_id],
        queryFn: async () => {
            const response = await apiProductionScanning.apiCurrentTimer({ staff_id, stage_id });
            return response;
        },
        enabled: Boolean(staff_id && stage_id) && (options.enabled ?? true),
        ...options,
    });
};