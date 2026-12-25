import apiImportStaff from '@/Api/apiPersonnel/apiImportStaff';
import { useMutation } from '@tanstack/react-query';

export const useImportStaffEmbed = () => {
  return useMutation({
    mutationFn: async () => {
      return await apiImportStaff.apiCreateEmbedSession();
    },
  });
};

