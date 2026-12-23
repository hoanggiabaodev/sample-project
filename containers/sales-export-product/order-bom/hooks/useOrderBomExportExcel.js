import apiOrderBom from '@/Api/apiSalesExportProduct/orderBom/apiOrderBom';
import { useMutation } from '@tanstack/react-query';
import * as XLSX from 'xlsx-js-style';

const BORDER_STYLE = {
  top: { style: 'thin', color: { rgb: 'D9D9D9' } },
  bottom: { style: 'thin', color: { rgb: 'D9D9D9' } },
  left: { style: 'thin', color: { rgb: 'D9D9D9' } },
  right: { style: 'thin', color: { rgb: 'D9D9D9' } },
};

const EXCEL_HEADER_STYLE = {
  fill: { fgColor: { rgb: 'C7DFFB' } },
  font: { bold: true, color: { rgb: '000000' } },
  alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
  border: BORDER_STYLE,
};

const EXCEL_CELL_CENTER = {
  alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
  border: BORDER_STYLE,
};

const EXCEL_CELL_LEFT = {
  alignment: { horizontal: 'left', vertical: 'center', wrapText: true },
  border: BORDER_STYLE,
};

const EXCEL_CELL_NUMBER = {
  alignment: { horizontal: 'right', vertical: 'center' },
  numFmt: '#,##0.####',
  border: BORDER_STYLE,
};

const EXCEL_CELL_SHORTAGE = {
  ...EXCEL_CELL_NUMBER,
  font: { bold: true, color: { rgb: 'EE1E1E' } },
};

const EXCEL_TOTAL_STYLE = {
  fill: { fgColor: { rgb: 'F2F4F7' } },
  font: { bold: true, color: { rgb: '000000' } },
  alignment: { horizontal: 'right', vertical: 'center' },
  numFmt: '#,##0.####',
  border: BORDER_STYLE,
};

const roundNum = val => Math.round((Number(val || 0) + Number.EPSILON) * 10000) / 10000;

const formatVariation = val => (val && val !== '(None)' ? val : '');

const buildSheet = ({ headers, widths, rows, totalRow }) => {
  const aoa = [
    headers.map(h => ({ v: h, t: 's', s: EXCEL_HEADER_STYLE })),
    ...rows,
  ];
  const rowHeights = [{ hpt: 28 }, ...rows.map(() => ({ hpt: 22 }))];

  if (totalRow) {
    aoa.push(totalRow);
    rowHeights.push({ hpt: 24 });
  }

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = widths.map(wch => ({ wch }));
  ws['!rows'] = rowHeights;
  return ws;
};

export const useOrderBomExportExcel = () => {
  return useMutation({
    mutationFn: async ({ activeTabId, ...payload }) => {
      return await apiOrderBom.apiExportExcel(payload);
    },
    onSuccess: (res, variables) => {
      const data = res?.data;
      if (!data) return;

      const matSum = data.summary?.materials || {};

      const materialHeaders = [
        'STT',
        'Mã NVL',
        'Tên NVL',
        'Biến thể',
        'ĐVT',
        'Số lượng cần',
        'Quy đổi',
        'Tồn kho',
        'Thiếu',
      ];
      const materialWidths = [6, 16, 32, 22, 10, 16, 16, 14, 14];
      const materialRows = (data.materials || []).map((item, idx) => {
        const shortage = roundNum(item.quantity_shortage);
        return [
          { v: item.stt ?? idx + 1, t: 'n', s: EXCEL_CELL_CENTER },
          { v: item.item_code || '', t: 's', s: EXCEL_CELL_LEFT },
          { v: item.item_name || '', t: 's', s: EXCEL_CELL_LEFT },
          { v: formatVariation(item.item_variation), t: 's', s: EXCEL_CELL_LEFT },
          { v: item.unit_name || '', t: 's', s: EXCEL_CELL_CENTER },
          { v: roundNum(item.total_quota), t: 'n', s: EXCEL_CELL_NUMBER },
          { v: roundNum(item.quota_primary), t: 'n', s: EXCEL_CELL_NUMBER },
          { v: roundNum(item.quantity_warehouse), t: 'n', s: EXCEL_CELL_NUMBER },
          { v: shortage, t: 'n', s: shortage > 0 ? EXCEL_CELL_SHORTAGE : EXCEL_CELL_NUMBER },
        ];
      });
      const matTotalRow = [
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: 'Tổng cộng', t: 's', s: { ...EXCEL_TOTAL_STYLE, alignment: { horizontal: 'left', vertical: 'center' } } },
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: roundNum((data.materials || []).reduce((sum, item) => sum + Number(item.total_quota || 0), 0)), t: 'n', s: EXCEL_TOTAL_STYLE },
        { v: roundNum(matSum.total_quota_primary), t: 'n', s: EXCEL_TOTAL_STYLE },
        { v: roundNum(matSum.total_quantity_warehouse), t: 'n', s: EXCEL_TOTAL_STYLE },
        { v: roundNum(matSum.total_quantity_shortage), t: 'n', s: EXCEL_TOTAL_STYLE },
      ];

      const semiSum = data.summary?.semi_products || {};

      const semiHeaders = [
        'STT',
        'Mã BTP',
        'Tên BTP',
        'Biến thể',
        'ĐVT',
        'Số lượng cần',
        'Quy đổi',
        'Tồn kho',
        'Thiếu',
      ];
      const semiWidths = [6, 16, 32, 22, 10, 16, 16, 14, 14];
      const semiRows = (data.semi_products || []).map((item, idx) => {
        const shortage = roundNum(item.quantity_shortage);
        const totalQuota = item.total_quota ?? item.quota_primary;
        return [
          { v: item.stt ?? idx + 1, t: 'n', s: EXCEL_CELL_CENTER },
          { v: item.item_code || '', t: 's', s: EXCEL_CELL_LEFT },
          { v: item.item_name || '', t: 's', s: EXCEL_CELL_LEFT },
          { v: formatVariation(item.item_variation), t: 's', s: EXCEL_CELL_LEFT },
          { v: item.unit_name || '', t: 's', s: EXCEL_CELL_CENTER },
          { v: roundNum(totalQuota), t: 'n', s: EXCEL_CELL_NUMBER },
          { v: roundNum(item.quota_primary), t: 'n', s: EXCEL_CELL_NUMBER },
          { v: roundNum(item.quantity_warehouse), t: 'n', s: EXCEL_CELL_NUMBER },
          { v: shortage, t: 'n', s: shortage > 0 ? EXCEL_CELL_SHORTAGE : EXCEL_CELL_NUMBER },
        ];
      });
      const semiTotalRow = [
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: 'Tổng cộng', t: 's', s: { ...EXCEL_TOTAL_STYLE, alignment: { horizontal: 'left', vertical: 'center' } } },
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: '', t: 's', s: EXCEL_TOTAL_STYLE },
        { v: roundNum((data.semi_products || []).reduce((sum, item) => sum + Number(item.total_quota ?? item.quota_primary ?? 0), 0)), t: 'n', s: EXCEL_TOTAL_STYLE },
        { v: roundNum(semiSum.total_quota_primary), t: 'n', s: EXCEL_TOTAL_STYLE },
        { v: roundNum(semiSum.total_quantity_warehouse), t: 'n', s: EXCEL_TOTAL_STYLE },
        { v: roundNum(semiSum.total_quantity_shortage), t: 'n', s: EXCEL_TOTAL_STYLE },
      ];

      const wb = XLSX.utils.book_new();
      const wsMaterials = buildSheet({
        headers: materialHeaders,
        widths: materialWidths,
        rows: materialRows,
        totalRow: matTotalRow,
      });
      const wsSemi = buildSheet({
        headers: semiHeaders,
        widths: semiWidths,
        rows: semiRows,
        totalRow: semiTotalRow,
      });

      if (variables?.activeTabId === 'semi_products') {
        XLSX.utils.book_append_sheet(wb, wsSemi, 'Bán thành phẩm');
        XLSX.utils.book_append_sheet(wb, wsMaterials, 'Nguyên vật liệu');
      } else {
        XLSX.utils.book_append_sheet(wb, wsMaterials, 'Nguyên vật liệu');
        XLSX.utils.book_append_sheet(wb, wsSemi, 'Bán thành phẩm');
      }

      XLSX.writeFile(wb, data.filename || 'dinh_muc_bom_don_hang.xlsx');
    },
  });
};
