import { _ServerInstance as axiosCustom } from "@/services/axios";

/**
 * @typedef {Object} StartTimerPayload
 * @property {number} stage_id - ID công đoạn
 * @property {number} staff_id - ID nhân viên bấm giờ
 */

/**
 * @typedef {Object} StartTimerResponse
 * @property {number} result - Result code (1 = success)
 * @property {string} message - Response message
 * @property {Object} data - Response data
 * @property {number} data.id - ID bấm giờ
 * @property {string} data.start_time - Thời gian bắt đầu
 */

/**
 * @typedef {Object} TimerPayload
 * @property {number} id - ID bấm giờ
 * @property {number} staff_id - ID nhân viên bấm giờ
 */

/**
 * @typedef {Object} PauseTimerResponse
 * @property {number} result - Result code (1 = success)
 * @property {string} message - Response message
 * @property {Object} data - Response data
 * @property {string} data.pause_time - Thời gian tạm dừng
 * @property {number} data.working_time - Thời gian làm việc (tính bằng giây)
 */

/**
 * @typedef {Object} ResumeTimerResponse
 * @property {number} result - Result code (1 = success)
 * @property {string} message - Response message
 * @property {Object} data - Response data
 * @property {string} data.resume_time - Thời gian tiếp tục
 * @property {number} data.pause_duration - Độ dài của lần tạm dừng
 * @property {number} data.total_pause_time - Tổng thời gian tạm dừng
 */

/**
 * @typedef {Object} EndTimerPayload
 * @property {number} id - ID bấm giờ
 * @property {number} staff_id - ID nhân viên bấm giờ
 * @property {string} [note] - Ghi chú (tùy chọn)
 */

/**
 * @typedef {Object} EndTimerResponse
 * @property {number} result - Result code (1 = success)
 * @property {string} message - Response message
 * @property {Object} data - Response data
 * @property {string} data.end_time - Thời gian kết thúc
 * @property {number} data.total_time - Tổng thời gian làm việc (tính bằng giây)
 * @property {number} data.total_pause_time - Tổng thời gian tạm dừng
 */

/**
 * @typedef {Object} HandlingFinishedStagesPayload
 * @property {number[]} stage_ids - Danh sách ID công đoạn
 * @property {number} staff_id - ID nhân viên
 * @property {number} poi_id_request - ID chi tiết đơn hàng (poi_id)
 * @property {number|string} history_id - ID lịch sử quét từ màn quét
 * @property {number} is_production_input - Loại nhập sản xuất (mặc định: 2)
 */

/**
 * @typedef {Object} HandlingFinishedStagesResponse
 * @property {number} result - Result code (1 = success)
 * @property {string} message - Response message
 * @property {Object} [data] - Response data
 */

const apiProductionScanning = {
    /**
     * Bắt đầu bấm giờ công đoạn sản xuất
     * @param {StartTimerPayload} data - Dữ liệu yêu cầu
     * @returns {Promise<StartTimerResponse>}
     */
    async apiStartTimer(data) {
        const response = await axiosCustom('POST', `/api_web/scan-production-timesheets/start-timer`, { data });
        return response.data;
    },

    /**
     * Tạm dừng bấm giờ công đoạn sản xuất
     * @param {TimerPayload} data - Dữ liệu yêu cầu
     * @returns {Promise<PauseTimerResponse>}
     */
    async apiPauseTimer(data) {
        const response = await axiosCustom('POST', `/api_web/scan-production-timesheets/pause-timer`, { data });
        return response.data;
    },

    /**
     * Tiếp tục bấm giờ công đoạn sản xuất
     * @param {TimerPayload} data - Dữ liệu yêu cầu
     * @returns {Promise<ResumeTimerResponse>}
     */
    async apiResumeTimer(data) {
        const response = await axiosCustom('POST', `/api_web/scan-production-timesheets/resume-timer`, { data });
        return response.data;
    },

    /**
     * Kết thúc bấm giờ công đoạn sản xuất
     * @param {EndTimerPayload} data - Dữ liệu yêu cầu
     * @returns {Promise<EndTimerResponse>}
     */
    async apiEndTimer(data) {
        const response = await axiosCustom('POST', `/api_web/scan-production-timesheets/end-timer`, { data });
        return response.data;
    },

    async apiActiveStages(data) {
        const response = await axiosCustom('POST', `/api_web/api_manufactures/activeStages`, { data });
        return response.data;
    },

    /**
     * Xử lý các công đoạn đã hoàn thành
     * @param {HandlingFinishedStagesPayload} data - Dữ liệu yêu cầu
     * @returns {Promise<HandlingFinishedStagesResponse>}
     */
    async apiHandlingFinishedStages(data) {
        const response = await axiosCustom('POST', `/api_web/api_manufactures/handlingFinishedStages`, data);
        return response.data;
    },

    async apiCurrentTimer(params) {
        const response = await axiosCustom('GET', `/api_web/scan-production-timesheets/current-timer`, { params });
        return response.data;
    }
};

export default apiProductionScanning;
