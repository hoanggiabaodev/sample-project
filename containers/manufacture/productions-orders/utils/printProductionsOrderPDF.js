import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import moment from 'moment';
import { applyCommonStyles, ensureTimesNewRomanFonts, openPdf, PDF_THEME } from '@/utils/pdfCommon';

const PLACEHOLDER_QR_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==';

const QR_SIZE = 50;

const urlToDataUrl = async url => {
  try {
    if (!url) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise(resolve => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.warn('Không thể tải QR image:', error);
    return null;
  }
};

// Convert qr_url strings to base64 dataURLs before passing to pdfmake.
const buildQrImagesMap = async items => {
  const qrMap = {};
  await Promise.all(
    items.map(async (item, idx) => {
      const key = `qr_${item.poi_id || idx}`;
      const qrUrl = item?.qr_url;
      if (qrUrl) {
        const dataUrl = await urlToDataUrl(qrUrl);
        qrMap[key] = dataUrl || PLACEHOLDER_QR_BASE64;
      }
    })
  );
  return qrMap;
};

export const printProductionsOrderPDF = async ({ data, dataSeting }) => {
  if (!data) {
    console.error('printProductionsOrderPDF: Không có dữ liệu');
    return;
  }

  try {
    await ensureTimesNewRomanFonts();
  } catch (error) {
    console.error('Lỗi khi load font:', error);
    throw error;
  }

  const dataCompany = dataSeting;
  const { PRIMARY, BORDER, TEXT, SUBTEXT, CODETEXT } = PDF_THEME;

  const formatNumber = number => {
    if (typeof number === 'string') {
      return formatNumberConfig(+number ? +number : 0, dataSeting);
    } else if (typeof number === 'undefined') {
      return formatNumberConfig(0, dataSeting);
    }
    return formatNumberConfig(number, dataSeting);
  };

  const currentDate = moment().format('DD/MM/YYYY HH:mm:ss');

  const PAPER_80_WIDTH = 80 * 2.83465;
  const MARGIN_H = 10;
  const CONTENT_W = PAPER_80_WIDTH - MARGIN_H * 2;
  const INFO_WIDTH = CONTENT_W - QR_SIZE - 6;

  // Single-item page height (fits 80mm thermal roll)
  const SINGLE_PAGE_HEIGHT = 255;

  const items = Array.isArray(data?.items) && data.items.length > 0 ? data.items : [];
  const hasItems = items.length > 0;

  // Pre-generate all QR images upfront using qr_url from item data
  const qrImagesMap = await buildQrImagesMap(items);

  // Ensure a placeholder QR is registered when there are no items
  if (!hasItems && !qrImagesMap.qr_placeholder) {
    qrImagesMap.qr_placeholder = PLACEHOLDER_QR_BASE64;
  }

  // Build page header content (company + QR + title + order meta)
  // qrImageKey: the key under docDefinition.images where this page's QR is registered (already base64)
  const buildHeaderContent = (qrImageKey) => [
    {
      canvas: [
        {
          type: 'line',
          x1: -MARGIN_H,
          y1: 0,
          x2: CONTENT_W + MARGIN_H,
          y2: 0,
          lineWidth: 5,
          lineColor: '#ffffff',
        },
      ],
      margin: [0, 0, 0, 6],
    },
    {
      columns: [
        {
          width: QR_SIZE,
          stack: [
            {
              image: qrImageKey,
              width: QR_SIZE,
              height: QR_SIZE,
              fit: [QR_SIZE, QR_SIZE],
            },
          ],
        },
        {
          width: INFO_WIDTH,
          stack: [
            {
              text: dataCompany?.company_name ? dataCompany.company_name.toUpperCase() : 'FoSo',
              style: 'pwCompanyName',
              fontSize: 10,
              bold: true,
              color: PRIMARY,
            },
            {
              text: dataCompany?.company_phone_number || '0123456789',
              style: 'pwCompanyMeta',
              fontSize: 8,
              margin: [0, 2, 0, 0],
            },
            {
              text: dataCompany?.company_address || '69/1/3 Nguyễn Gia Trí, Phường 25, Quận Bình Thạnh, TP.HCM',
              style: 'pwCompanyMeta',
              fontSize: 7,
              margin: [0, 2, 0, 0],
            },
          ],
          margin: [4, 0, 0, 0],
        },
      ],
      margin: [0, 0, 0, 6],
    },
    {
      canvas: [
        {
          type: 'line',
          x1: 0,
          y1: 0,
          x2: CONTENT_W,
          y2: 0,
          lineWidth: 0.5,
          lineColor: BORDER,
        },
      ],
      margin: [0, 0, 0, 4],
    },
    {
      text: 'LỆNH SẢN XUẤT',
      style: 'pwTitle',
      alignment: 'center',
      margin: [0, 2, 0, 4],
    },
    {
      columns: [
        {
          width: '50%',
          stack: [
            {
              text: [
                { text: 'Mã LSX: ', style: 'pwMetaLabel', fontSize: 10 },
                { text: `${data?.code || 'LSX-XXXX'}`, style: 'pwMetaValue', fontSize: 10, bold: true },
              ],
            },
          ],
        },
        {
          width: '50%',
          stack: [
            {
              text: [
                { text: 'Ngày: ', style: 'pwMetaLabel', fontSize: 10 },
                {
                  text: `${data?.date ? formatMoment(data?.date, FORMAT_MOMENT.DATE_SLASH_LONG) : moment().format('DD/MM/YYYY')}`,
                  style: 'pwMetaValue',
                  fontSize: 10,
                },
              ],
              alignment: 'right',
            },
          ],
        },
      ],
      margin: [0, 0, 0, 4],
    },
  ];

  // Build a single-item table row
  const buildItemRow = item => {
    const productName = item?.item?.item_name || item?.item_name || item?.name || '';
    const productCode = item?.item?.code || item?.code || '';
    const productVariation = item?.item?.product_variation || item?.product_variation || '';
    const qty = item?.quantity || 0;
    const requiredDate = item?.required_date || item?.delivery_date || data?.delivery_date || '';

    const nameStack = [
      { text: productName, fontSize: 10 },
      ...(productCode ? [{ text: `Mã: ${productCode}`, fontSize: 9, color: CODETEXT, margin: [0, 1, 0, 0] }] : []),
      ...(productVariation ? [{ text: productVariation, fontSize: 9, color: SUBTEXT, margin: [0, 1, 0, 0] }] : []),
    ];

    return {
      table: {
        widths: ['*', 'auto', 64],
        body: [
          [
            { text: 'Mặt hàng', alignment: 'left', bold: true, fontSize: 10, color: TEXT },
            { text: 'SL', alignment: 'center', bold: true, fontSize: 10, color: TEXT },
            { text: 'Ngày cần hàng', alignment: 'center', bold: true, fontSize: 10, color: TEXT },
          ],
          [
            { stack: nameStack, alignment: 'left' },
            { text: `${formatNumber(+qty)}`, alignment: 'center', fontSize: 10 },
            { text: requiredDate ? formatMoment(requiredDate, FORMAT_MOMENT.DATE_SLASH_LONG) : '', alignment: 'center', fontSize: 10 },
          ],
        ],
        layout: {
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
          hLineColor: () => BORDER,
          vLineColor: () => BORDER,
          paddingLeft: () => 4,
          paddingRight: () => 4,
          paddingTop: () => 3,
          paddingBottom: () => 3,
        },
      },
      margin: [0, 0, 0, 6],
    };
  };

  // Assemble content: one section per item, each starting with a page break
  const content = [];
  items.forEach((item, idx) => {
    const qrImageKey = `qr_${item.poi_id || idx}`;
    if (idx > 0) {
      content.push({ text: '', pageBreak: 'before' });
    }
    content.push(...buildHeaderContent(qrImageKey));
    content.push(buildItemRow(item));
  });

  if (!hasItems) {
    content.push(...buildHeaderContent('qr_placeholder'));
    content.push(buildItemRow(null));
  }

  const docDefinition = {
    info: {
      title: `Lệnh sản xuất - ${data?.code}`,
      author: 'FMRP',
      subject: 'Productions Order',
      keywords: 'PDF',
    },
    pageSize: {
      width: PAPER_80_WIDTH,
      height: SINGLE_PAGE_HEIGHT,
    },
    pageMargins: [MARGIN_H, 0, MARGIN_H, 16],
    pageOrientation: 'portrait',
    defaultStyle: {
      font: 'TimesNewRoman',
    },
    footer: () => ({
      columns: [
        {
          text: `${currentDate}`,
          alignment: 'left',
          margin: [MARGIN_H, 0, 0, 0],
          fontSize: 6,
          color: SUBTEXT,
        },
        {
          text: 'FMRP - Quản Lý Xưởng Online',
          alignment: 'right',
          margin: [0, 0, MARGIN_H, 0],
          fontSize: 6,
          color: PRIMARY,
        },
      ],
    }),
    content,
    dontBreakRows: true,
    images: qrImagesMap,
  };

  applyCommonStyles(docDefinition, TEXT, SUBTEXT, CODETEXT);

  try {
    openPdf(docDefinition);
  } catch (error) {
    console.error('Lỗi khi tạo PDF:', error);
    throw error;
  }
};
