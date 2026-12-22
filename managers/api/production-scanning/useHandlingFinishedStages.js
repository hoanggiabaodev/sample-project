import { useMutation } from '@tanstack/react-query';
import apiProductionScanning from '@/Api/apiManufacture/manufacture/productionScanning/apiProductionScanning';
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import useFeature from '@/hooks/useConfigFeature';
import { formatMoment } from '@/utils/helpers/formatMoment';
import { v4 as uuidv4 } from 'uuid';

const toFormData = (payload = {}, featureFlags = {}) => {
    const formData = new FormData();
    const { dataMaterialExpiry, dataProductExpiry, dataProductSerial } = featureFlags;
    const objectData = payload?.objectData || {};
    const dataTableProducts = objectData?.dataTableProducts?.data?.items || [];
    const dataTableBom = objectData?.dataTableBom?.data?.boms || [];
    // bomItemsPod may be passed in different shapes (nested under dataTableBom.data, directly on dataTableBom,
    // or on objectData/payload). Normalize by checking multiple locations and unwrapping array payloads.
    let bomItemsPod = objectData?.dataTableBom?.data?.bomItemsPod ?? objectData?.dataTableBom?.bomItemsPod ?? objectData?.bomItemsPod ?? payload?.bomItemsPod;
    if (Array.isArray(bomItemsPod)) bomItemsPod = bomItemsPod[0] || {};

    formData.append('po_id', payload?.poId ?? '');
    formData.append('warehouse_import_id', objectData?.objectWareHouse?.id ?? '');
    formData.append('is_production_input', objectData?.is_production_input ?? payload?.is_production_input ?? 0);
    formData.append('timesheet_id', objectData?.timesheet_id ?? '');
    formData.append('start_date', objectData?.start_date ?? '');
    formData.append('end_date', objectData?.end_date ?? '');
    formData.append('is_product', objectData?.is_product ?? '');
    formData.append('end_timer', objectData?.end_timer ?? 0);

    if (payload?.poi_id_request !== undefined && payload?.poi_id_request !== null) {
        formData.append('poi_id_request', payload.poi_id_request);
    }

    // Always include staff_id_request (empty string when not provided)
    formData.append('staff_id_request', payload?.staff_id_request ?? '');

    // is_web flag for requests originating from web client
    formData.append('is_web', payload?.is_web ?? 0);

    if (payload?.history_id !== undefined && payload?.history_id !== null) {
        formData.append('history_id', payload.history_id);
    }

    dataTableProducts.forEach((element, index) => {
        if (!element?.quantityEnterClient && !element?.quantityError) {
            return;
        }

        const itemId = element?.id || uuidv4();
        const errorTags = element?.error_tags || [];
        const errorImages = element?.error_images || [];

        formData.append(`items[${index}][id]`, itemId);
        formData.append(`items[${index}][id_image]`, itemId);
        formData.append(`items[${index}][bom_id]`, element?.bom_id ?? '');
        formData.append(`items[${index}][poi_id]`, element?.poi_id ?? '');
        formData.append(`items[${index}][pp_id]`, element?.pp_id ?? '');
        formData.append(`items[${index}][parent_id]`, element?.parent_id ?? '');
        formData.append(`items[${index}][item_id]`, element?.item_id ?? '');
        formData.append(`items[${index}][item_code]`, element?.item_code ?? '');
        formData.append(`items[${index}][item_name]`, element?.item_name ?? '');
        formData.append(`items[${index}][unit_name]`, element?.unit_name ?? '');
        formData.append(`items[${index}][reference_no_detail]`, element?.reference_no_detail ?? '');
        formData.append(`items[${index}][quantity]`, element?.quantityEnterClient ?? element?.quantity_success ?? 0);
        formData.append(`items[${index}][quantity_success]`, element?.quantityEnterClient ?? element?.quantity_success ?? 0);
        formData.append(`items[${index}][quantity_error]`, element?.quantityError ?? element?.error ?? 0);
        formData.append(`items[${index}][quantity_rest]`, element?.quantity_rest ?? 0);
        formData.append(`items[${index}][product_variation]`, element?.product_variation ?? '');
        formData.append(`items[${index}][pois_id]`, element?.pois_id ?? 0);
        formData.append(`items[${index}][type]`, element?.type ?? '');
        formData.append(`items[${index}][type_products]`, element?.type_products ?? '');
        formData.append(`items[${index}][number]`, element?.number ?? '');
        formData.append(`items[${index}][final_stage]`, element?.final_stage ?? '');
        formData.append(`items[${index}][item_variation_id]`, element?.item_variation_id ?? '');
        formData.append(`items[${index}][price_stage]`, element?.price_stage ?? '');

        if (element?.final_stage == 1) {
            if (dataMaterialExpiry?.is_enable === '1' || dataProductExpiry?.is_enable === '1') {
                formData.append(`items[${index}][lot]`, element?.lot ?? '');
                formData.append(
                    `items[${index}][date_expiration]`,
                    formatMoment(element?.date, FORMAT_MOMENT.DATE_SLASH_LONG) ?? ''
                );
            }

            if (dataProductSerial?.is_enable === '1') {
                for (let serialIndex = 0; serialIndex < (element?.serial?.length || 0); serialIndex++) {
                    const elementSerial = element?.serial[serialIndex];
                    formData.append(`items[${index}][serial_quantity][${serialIndex}]`, elementSerial?.value ?? '');
                }

                for (let serialErrorIndex = 0; serialErrorIndex < (element?.serialError?.length || 0); serialErrorIndex++) {
                    const elementSerialError = element?.serialError[serialErrorIndex];
                    formData.append(`items[${index}][serial_quantity_error][${serialErrorIndex}]`, elementSerialError?.value ?? '');
                }
            }
        }

        errorTags.forEach((tag, tagIndex) => {
            if (tag !== undefined && tag !== null) {
                formData.append(`items[${index}][error_tags][${tagIndex}]`, tag);
            }
        });

        errorImages.forEach((file, imgIndex) => {
            const imageFile = file?.file || file;
            if (imageFile instanceof File) {
                formData.append(`error_images[${itemId}][${imgIndex}]`, imageFile);
            }
        });
    });

    dataTableBom.forEach((element, index) => {
        formData.append(`boms[${index}][type_products]`, element?.type_products ?? '');
        formData.append(`boms[${index}][type_item]`, element?.type_item ?? '');
        formData.append(`boms[${index}][type_bom]`, element?.type_bom ?? '');
        formData.append(`boms[${index}][stage_id]`, element?.stage_id ?? '');
        formData.append(`boms[${index}][stage_name]`, element?.stage_name ?? '');
        formData.append(`boms[${index}][item_id]`, element?.item_id ?? '');
        formData.append(`boms[${index}][item_variation_option_value_id]`, element?.item_variation_option_value_id ?? '');
        formData.append(`boms[${index}][item_code]`, element?.item_code ?? '');
        formData.append(`boms[${index}][item_name]`, element?.item_name ?? '');
        formData.append(`boms[${index}][unit_name]`, element?.unit_name ?? '');
        formData.append(`boms[${index}][unit_name_primary]`, element?.unit_name_primary ?? '');
        formData.append(`boms[${index}][quota]`, element?.quota ?? '');
        formData.append(`boms[${index}][loss]`, element?.loss ?? '');
        formData.append(`boms[${index}][quota_exchange]`, element?.quota_exchange ?? '');
        formData.append(`boms[${index}][quantity_total_quota]`, element?.quantity_total_quota ?? '');
        formData.append(`boms[${index}][quantity_quota_primary]`, element?.quantity_quota_primary ?? '');
        formData.append(`boms[${index}][unit_id]`, element?.unit_id ?? '');
        formData.append(`boms[${index}][unit_parent_id]`, element?.unit_parent_id ?? '');
        formData.append(`boms[${index}][images]`, element?.images ?? '');
        formData.append(`boms[${index}][product_variation]`, element?.product_variation ?? '');
        formData.append(`boms[${index}][quantity_warehouse]`, element?.quantity_warehouse ?? '');
        formData.append(`boms[${index}][quantity_keep]`, element?.quantity_keep ?? '');
        formData.append(`boms[${index}][_id]`, element?._id ?? '');
        formData.append(`boms[${index}][pois_id]`, element?.pois_id ?? 0);

        for (let j = 0; j < (element?.warehouseId?.length || 0); j++) {
            const elementJ = element?.warehouseId[j];
            formData.append(`boms[${index}][list_warehouse_bom][${j}]`, elementJ?.id ?? '');
        }
    });

    formData.append('bomItemsPod', JSON.stringify(bomItemsPod || []));

    return formData;
};

/**
 * Hook để xử lý các công đoạn đã hoàn thành
 * @returns {Object} useMutation object with mutate function
 * @example
 * const { mutate: handleFinishedStages, isPending, error, data } = useHandlingFinishedStages();
 * 
 * handleFinishedStages({
 *   stage_ids: [1, 2, 3],
 *   staff_id: 5,
 *   poi_id_request: 123,
 *   history_id: 456,
 *   is_production_input: 2
 * });
 */
export const useHandlingFinishedStages = () => {
    const featureFlags = useFeature();

    return useMutation({
        mutationFn: async (payload) => {
            const response = await apiProductionScanning.apiHandlingFinishedStages(toFormData(payload, featureFlags));
            return response;
        },
    });
};