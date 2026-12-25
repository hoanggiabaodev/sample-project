import { _ServerInstance as axiosCustom } from '@/services/axios';

const apiImportStaff = {
  async apiCreateEmbedSession() {
    const response = await axiosCustom('POST', `/import_staff/create_embed_session`, {
      data: {},
    });
    return response.data;
  },
};

export default apiImportStaff;

