import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import {
  applyCommonStyles,
  createFooter,
  createHeaderBlock,
  createTopLineBlock,
  ensureTimesNewRomanFonts,
  openPdf,
  PDF_THEME,
} from '@/utils/pdfCommon';
import moment from 'moment';

export const printImportToOtherPDF = async ({ data, dataLang = {}, dataSeting }) => {
  if (!data) return;
  await ensureTimesNewRomanFonts();

  const dataCompany = dataSeting;
  const { PRIMARY, BORDER, TEXT, SUBTEXT } = PDF_THEME;

  const formatNumber = number => {
    if (typeof number === 'string') {
      return formatNumberConfig(+number ? +number : 0, dataSeting);
    }
    if (typeof number === 'undefined' || number === null) {
      return formatNumberConfig(0, dataSeting);
    }
    return formatNumberConfig(number, dataSeting);
  };

  const marginDate = [0, 10, 0, 0];
  const currentDate = moment().format('[Ngày] DD [Tháng] MM [Năm] YYYY');

  const headerBlock = createHeaderBlock(dataCompany);

  const titleBlock = {
    text: 'PHIẾU NHẬP KHO KHÁC',
    style: 'pwTitle',
    alignment: 'center',
    margin: [0, 12, 0, 8],
  };

  const metaRightBlock = {
    columns: [
      { width: '*', text: '' },
      {
        width: 220,
        stack: [
          {
            text: [
              { text: `${dataLang?.import_code_vouchers || 'Mã chứng từ'}: `, style: 'pwMetaLabel' },
              { text: `${data?.code || ''}`, style: 'pwMetaValue' },
            ],
          },
          {
            text: [
              { text: `${dataLang?.import_day_vouchers || 'Ngày chứng từ'}: `, style: 'pwMetaLabel' },
              {
                text: `${data?.date ? formatMoment(data.date, FORMAT_MOMENT.DATE_SLASH_LONG) : ''}`,
                style: 'pwMetaValue',
              },
            ],
          },
        ],
        alignment: 'right',
      },
    ],
    columnGap: 10,
    margin: [0, 0, 0, 10],
  };

  const infoBlock = {
    columns: [
      {
        width: '*',
        stack: [
          {
            text: [
              { text: 'Kho nhập: ', style: 'pwInfoLabel' },
              { text: `${data?.warehouse?.name || data?.warehouse_name || ''}`, style: 'pwInfoValue' },
            ],
          },
          {
            text: [
              { text: `${dataLang?.purchase_order_note || 'Ghi chú'}: `, style: 'pwInfoLabel' },
              { text: `${data?.note || ''}`, style: 'pwInfoValue' },
            ],
          },
        ],
      },
    ],
    columnGap: 20,
    margin: [0, 0, 0, 12],
  };

  const pwTableHeaderCell = (text, alignment = 'center') => ({
    text,
    alignment,
    bold: true,
    fontSize: 10,
    color: '#FFFFFF',
    fillColor: PRIMARY,
  });

  // Cấu trúc cột: STT | Mặt hàng | Thông tin | VTN | ĐVT | SL | Ghi chú
  const tableWidths = ['auto', '*', '*', 'auto', 'auto', 'auto', '*'];

  const headerRow = [
    pwTableHeaderCell('STT'),
    pwTableHeaderCell('Mặt hàng', 'left'),
    pwTableHeaderCell('Thông tin', 'left'),
    pwTableHeaderCell('VTN', 'left'),
    pwTableHeaderCell('ĐVT'),
    pwTableHeaderCell('SL'),
    pwTableHeaderCell(`${dataLang?.import_from_note || 'Ghi chú'}`, 'left'),
  ];

  const items = Array.isArray(data?.items) ? data.items : [];
  const totalImportQty = items.reduce((total, item) => total + Number(item?.quantity || 0), 0);

  const docDefinition = {
    info: {
      title: `Phiếu nhập kho khác - ${data?.code || ''}`,
      author: 'Foso',
      subject: 'Import To Other',
      keywords: 'PDF',
    },
    pageMargins: [40, 0, 40, 40],
    pageOrientation: 'portrait',
    defaultStyle: {
      font: 'TimesNewRoman',
    },
    footer: createFooter(PRIMARY),
    content: [
      createTopLineBlock(PRIMARY),
      headerBlock,
      titleBlock,
      metaRightBlock,
      infoBlock,
      {
        table: {
          widths: tableWidths,
          headerRows: 0,
          body: [
            headerRow,
            ...(items.length > 0
              ? items.map((item, index) => {
                  const nameStack = [
                    {
                      text: item?.item_name || item?.item?.name || '',
                      fontSize: 10,
                    },
                  ];

                  const infoStack = [
                    {
                      text: `Biến thể: ${item?.variant_name || item?.item?.product_variation || '(NONE)'}`,
                      fontSize: 9,
                    },
                  ];

                  if (item?.serial) {
                    infoStack.push({
                      text: [
                        { text: 'Serial: ', fontSize: 9 },
                        { text: item.serial, fontSize: 9 },
                      ],
                    });
                  }

                  if (item?.lot) {
                    infoStack.push({
                      text: [
                        { text: 'Lot: ', fontSize: 9 },
                        { text: item.lot, fontSize: 9 },
                      ],
                    });
                  }

                  if (item?.expiration_date) {
                    infoStack.push({
                      text: [
                        { text: 'Date: ', fontSize: 9 },
                        {
                          text: formatMoment(item.expiration_date, FORMAT_MOMENT.DATE_SLASH_LONG),
                          fontSize: 8.5,
                        },
                      ],
                    });
                  }

                  const unitText = item?.unit_name || item?.item?.unit_name || '';
                  const qtyValue = item?.quantity;

                  return [
                    {
                      text: `${index + 1}`,
                      alignment: 'center',
                      fontSize: 9,
                    },
                    {
                      stack: nameStack,
                    },
                    {
                      stack: infoStack,
                    },
                    {
                      text: item?.location?.name || item?.warehouse_location?.location_name || '',
                      fontSize: 9,
                      alignment: 'left',
                    },
                    {
                      text: unitText,
                      alignment: 'center',
                      fontSize: 9,
                    },
                    {
                      text: qtyValue != null ? `${formatNumber(+qtyValue)}` : '',
                      alignment: 'center',
                      fontSize: 9,
                    },
                    {
                      text: item?.note || '',
                      fontSize: 9,
                    },
                  ];
                })
              : []),
            [
              {
                text: `${dataLang?.production_warehouse_totalItem || 'Tổng mặt hàng'}`,
                bold: true,
                colSpan: 2,
                fontSize: 10,
                fillColor: '#F8FAFC',
              },
              '',
              {
                text: `${formatNumber(items.length)}`,
                bold: true,
                alignment: 'right',
                colSpan: tableWidths.length - 2,
                fontSize: 10,
                fillColor: '#F8FAFC',
              },
              ...Array(tableWidths.length - 3).fill(''),
            ],
            [
              {
                text: 'Tổng SL nhập kho',
                bold: true,
                colSpan: 2,
                fontSize: 10,
                fillColor: '#F8FAFC',
              },
              '',
              {
                text: `${formatNumber(totalImportQty)}`,
                bold: true,
                alignment: 'right',
                colSpan: tableWidths.length - 2,
                fontSize: 10,
                fillColor: '#F8FAFC',
              },
              ...Array(tableWidths.length - 3).fill(''),
            ],
          ],
        },
        layout: {
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
          hLineColor: () => BORDER,
          vLineColor: () => BORDER,
          paddingLeft: () => 6,
          paddingRight: () => 6,
          paddingTop: () => 4,
          paddingBottom: () => 4,
        },
        margin: [0, 0, 0, 6],
      },
      { style: 'dateTexts', text: `${currentDate}`, alignment: 'right', margin: marginDate },
      {
        columns: [
          {
            width: '33%',
            stack: [
              { text: '', style: 'dateText', alignment: 'center', fontSize: 10 },
              {
                text: `${dataLang?.PDF_Deliver || 'Người giao'}`,
                style: 'signatureText',
                alignment: 'center',
                fontSize: 10,
                bold: true,
              },
              {
                text: `(${dataLang?.PDF_sign || 'Ký, họ tên'})`,
                style: 'signatureText',
                alignment: 'center',
                fontSize: 10,
              },
            ],
          },
          {
            width: '33%',
            stack: [
              { text: '', style: 'dateText', alignment: 'center', fontSize: 10 },
              {
                text: `${dataLang?.PDF_Receiver || 'Người nhận'}`,
                style: 'signatureText',
                alignment: 'center',
                fontSize: 10,
                bold: true,
              },
              {
                text: `(${dataLang?.PDF_sign || 'Ký, họ tên'})`,
                style: 'signatureText',
                alignment: 'center',
                fontSize: 10,
              },
            ],
          },
          {
            width: '33%',
            stack: [
              { text: '', style: 'dateText', alignment: 'center', fontSize: 10 },
              {
                text: `${dataLang?.PDF_Stocker || 'Thủ kho'}`,
                style: 'signatureText',
                alignment: 'center',
                fontSize: 10,
                bold: true,
              },
              {
                text: `(${dataLang?.PDF_sign || 'Ký, họ tên'})`,
                style: 'signatureText',
                alignment: 'center',
                fontSize: 10,
              },
            ],
          },
        ],
        columnGap: 2,
      },
    ],
    dontBreakRows: true,
    images: {
      logo: {
        url: `${dataCompany?.company_logo}`,
      },
    },
  };

  applyCommonStyles(docDefinition, TEXT, SUBTEXT);
  openPdf(docDefinition);
};

