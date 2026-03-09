import apiComons from "@/Api/apiComon/apiComon";
import { useQuery } from "@tanstack/react-query";

export const useProvinceNew = (enabled = true) => {
    return useQuery({
        queryKey: ["api_province_new"],
        queryFn: async () => {
            const rResult = await apiComons.apiProvinceNew();
            return rResult;
        },
        enabled: !!enabled,
        select: (res) =>
            (res?.data ?? []).map((item) => ({
                value: item.code,
                label: item.full_name,
            })),
    });
};

export const useWardNew = (id, enabled = true) => {
    return useQuery({
        queryKey: ["api_ward_new", id],
        queryFn: async () => {
            const rResult = await apiComons.apiWardNew(id);
            return rResult;
        },
        enabled: !!enabled && !!id,
        select: (res) =>
            (res?.data ?? []).map((item) => ({
                value: item.code,
                label: item.full_name,
            })),
    });
};