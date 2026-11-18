export const REPORT_TITLE = 'Bảng Cân Đối Kế Toán';

export const BREADCRUMB_ITEMS = [
  { label: 'Báo cáo' },
  { label: REPORT_TITLE },
];

export const CURRENT_YEAR = new Date().getFullYear();
export const CURRENT_MONTH = String(new Date().getMonth() + 1);
export const CURRENT_QUARTER = String(Math.floor(new Date().getMonth() / 3) + 1);

export const YEAR_OPTIONS = Array.from({ length: 28 }, (_, i) => {
  const y = CURRENT_YEAR - i + 1;
  return {
    value: y,
    label: `${y}`,
  };
});

// Danh sách lựa chọn Quý
export const QUARTER_OPTIONS = [
  { value: '1', label: 'Quý 1' },
  { value: '2', label: 'Quý 2' },
  { value: '3', label: 'Quý 3' },
  { value: '4', label: 'Quý 4' },
];

// Danh sách lựa chọn Tháng
export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: `${i + 1}`,
  label: `Tháng ${i + 1}`,
}));

// Cấu hình định dạng số
export const DEFAULT_NUMBER_SETTINGS = {
  thousand_separator: ',',
  decimal_separator: '.',
  decimals_number: 0,
  remove_decimals_on_zero: 1,
};

export const DEFAULT_BALANCE_SHEET_ROWS = [
// A. TÀI SẢN NGẮN HẠN
  { id: '100', label: 'A- Tài sản ngắn hạn', code: '100', ending: 17480379323, beginning: 15413803272, bold: true },
  { id: '110', label: 'I- Tiền và các khoản tương đương tiền', code: '110', ending: -11223613518, beginning: -3073882987, bold: true, sub: true },
  { id: '111', label: '1. Tiền', code: '111', explanation: 'VI.1', ending: -11223613518, beginning: -3073882987, sub: true },
  { id: '111-1', label: '- Tiền mặt tại quỹ', ending: -11291355442, beginning: -3082660173, sub2: true, italic: true },
  { id: '111-2', label: '- Tiền gửi Ngân hàng', ending: 67741924, beginning: 8777186, sub2: true, italic: true },
  { id: '111-3', label: '- Tiền đang chuyển', sub2: true, italic: true },
  { id: '112', label: '2. Các khoản tương đương tiền', code: '112', sub: true },
  { id: '112-1', label: '- Tiền gửi có kỳ hạn', sub2: true, italic: true },
  { id: '112-2', label: '- Các khoản đầu tư khác nắm giữ đến ngày đáo hạn', sub2: true, italic: true },

  { id: '120', label: 'II- Đầu tư tài chính ngắn hạn', code: '120', bold: true, sub: true },
  { id: '121', label: '1. Chứng khoán kinh doanh', code: '121', explanation: 'VI.2a', sub: true },
  { id: '122', label: '2. Dự phòng giảm chứng khoán kinh doanh (*)', code: '122', sub: true },
  { id: '123', label: '3. Đầu tư nắm giữ đến ngày đáo hạn', code: '123', explanation: 'VI.2b', sub: true },
  { id: '123-1', label: '- Tiền gửi có kỳ hạn', sub2: true, italic: true },
  { id: '123-2', label: '- Trái phiếu', sub2: true, italic: true },
  { id: '123-3', label: '- Các khoản đầu tư khác nắm giữ đến ngày đáo hạn', sub2: true, italic: true },

  { id: '130', label: 'III- Các khoản phải thu ngắn hạn', code: '130', ending: 14265777000, beginning: 12871980811, bold: true, sub: true },
  { id: '131', label: '1. Phải thu ngắn hạn của khách hàng', code: '131', explanation: 'VI.3', ending: 9020809558, sub: true },
  { id: '132', label: '2. Trả trước cho người bán ngắn hạn', code: '132', explanation: 'VI.16', ending: 30315942, beginning: 34741600, sub: true },
  { id: '133', label: '3. Phải thu nội bộ ngắn hạn', code: '133', sub: true },
  { id: '133-1', label: '- PTNB về chênh lệch tỷ giá', sub2: true, italic: true },
  { id: '133-2', label: '- PTNB về chi phí đi vay đủ điều kiện được vốn hóa', sub2: true, italic: true },
  { id: '133-3', label: '- Phải thu nội bộ khác', sub2: true, italic: true },
  { id: '134', label: '4. Phải thu theo tiến độ kế hoạch HĐ xây dựng', code: '134', sub: true },
  { id: '135', label: '5. Phải thu về cho vay ngắn hạn', code: '135', sub: true },
  { id: '136', label: '6. Phải thu ngắn hạn khác', code: '136', explanation: 'VI.4', ending: 5214651500, beginning: 12837239211, sub: true },
  { id: '136-1', label: '- Phải thu về cổ phần hóa', sub2: true, italic: true },
  { id: '136-2', label: '- Phải thu khác', sub2: true, italic: true },
  { id: '136-3', label: '- Phải trả người lao động', sub2: true, italic: true },
  { id: '136-4', label: '- Phải trả, phải nộp khác', explanation: 'VI.19', sub2: true, italic: true },
  { id: '136-5', label: '- Tạm ứng', ending: 5214651500, beginning: 12837239211, sub2: true, italic: true },
  { id: '136-6', label: '- Cầm cố, thế chấp, ký quỹ, ký cược', sub2: true, italic: true },
  { id: '137', label: '7. Dự phòng phải thu ngắn hạn khó đòi (*)', code: '137', sub: true },
  { id: '139', label: '8. Tài sản thiếu chờ xử lý', code: '139', explanation: 'VI.5', sub: true },

  { id: '140', label: 'IV- Hàng tồn kho', code: '140', ending: 7907766321, beginning: 1333949643, bold: true, sub: true },
  { id: '141', label: '1. Hàng tồn kho', code: '141', explanation: 'VI.7', ending: 7907766321, beginning: 1333949643, sub: true },
  { id: '141-1', label: '- Hàng mua đang đi trên đường', sub2: true, italic: true },
  { id: '141-2', label: '- Nguyên liệu, vật liệu tồn kho', ending: 7907766321, beginning: 921210411, sub2: true, italic: true },
  { id: '141-3', label: '- Công cụ, dụng cụ trong kho', beginning: 113525784, sub2: true, italic: true },
  { id: '141-4', label: '- Loại trừ thiết bị phụ tùng thay thế dài hạn', sub2: true, italic: true },
  { id: '141-5', label: '- Chi phí sản xuất, kinh doanh dở dang', sub2: true, italic: true },
  { id: '141-6', label: '- Thành phẩm tồn kho', sub2: true, italic: true },
  { id: '141-7', label: '- Hàng hoá tồn kho', beginning: 299213448, sub2: true, italic: true },
  { id: '141-8', label: '- Hàng gửi đi bán', sub2: true, italic: true },
  { id: '141-9', label: '- Hàng hoá kho bảo thuế', sub2: true, italic: true },
  { id: '149', label: '2. Dự phòng giảm giá hàng tồn kho (*)', code: '149', sub: true },

  { id: '150', label: 'V- Tài sản ngắn hạn khác', code: '150', ending: 6530449520, beginning: 4281755805, bold: true, sub: true },
  { id: '151', label: '1. Chi phí trả trước ngắn hạn', code: '151', explanation: 'VI.13', ending: 1650098837, beginning: 319826793, sub: true },
  { id: '152', label: '2. Thuế GTGT được khấu trừ', code: '152', ending: 4813883295, beginning: 3895461624, sub: true },
  { id: '153', label: '3. Thuế và các khoản khác phải thu Nhà nước', code: '153', explanation: 'VI.17', ending: 66467388, beginning: 66467388, sub: true },
  { id: '154', label: '4. Giao dịch mua bán lại trái phiếu Chính phủ', code: '154', sub: true },
  { id: '155', label: '5. Tài sản ngắn hạn khác', code: '155', sub: true },

  // B. TÀI SẢN DÀI HẠN
  { id: '200', label: 'B- Tài sản dài hạn', code: '200', ending: 54071271692, beginning: 46702703250, bold: true },
  { id: '210', label: 'I- Các khoản phải thu dài hạn', code: '210', bold: true, sub: true },
  { id: '211', label: '1. Phải thu dài hạn của khách hàng', code: '211', explanation: 'VI.3', sub: true },
  { id: '212', label: '2. Trả trước cho người bán dài hạn', code: '212', explanation: 'VI.16', sub: true },
  { id: '213', label: '3. Vốn kinh doanh ở đơn vị trực thuộc', code: '213', sub: true },
  { id: '214', label: '4. Phải thu nội bộ dài hạn', code: '214', sub: true },
  { id: '214-1', label: '- PTNB về chênh lệch tỷ giá', sub2: true, italic: true },
  { id: '214-2', label: '- PTNB về chi phí đi vay đủ điều kiện được vốn hóa', sub2: true, italic: true },
  { id: '214-3', label: '- Phải thu nội bộ khác', sub2: true, italic: true },
  { id: '215', label: '5. Phải thu về cho vay dài hạn', code: '215', sub: true },
  { id: '216', label: '6. Phải thu dài hạn khác', code: '216', explanation: 'VI.4', ending: 500000000, beginning: 500000000, sub: true },
  { id: '216-1', label: '- Phải thu về cổ phần hóa', sub2: true, italic: true },
  { id: '216-2', label: '- Phải thu khác', sub2: true, italic: true },
  { id: '216-3', label: '- Phải trả người lao động', sub2: true, italic: true },
  { id: '216-4', label: '- Phải trả, phải nộp khác', explanation: 'VI.19', sub2: true, italic: true },
  { id: '216-5', label: '- Tạm ứng', sub2: true, italic: true },
  { id: '216-6', label: '- Cầm cố, thế chấp, ký quỹ, ký cược', ending: 500000000, beginning: 500000000, sub2: true, italic: true },
  { id: '219', label: '7. Dự phòng phải thu dài hạn khó đòi (*)', code: '219', ending: -500000000, beginning: -500000000, sub: true },

  { id: '220', label: 'II- Tài sản cố định', code: '220', bold: true, sub: true },
  { id: '221', label: '1. Tài sản cố định hữu hình', code: '221', explanation: 'VI.9', sub: true },
  { id: '222', label: '- Nguyên giá', code: '222', sub2: true, italic: true },
  { id: '223', label: '- Giá trị hao mòn luỹ kế (*)', code: '223', sub2: true, italic: true },
  { id: '224', label: '2. Tài sản cố định thuê tài chính', code: '224', explanation: 'VI.11', sub: true },
  { id: '225', label: '- Nguyên giá', code: '225', sub2: true, italic: true },
  { id: '226', label: '- Giá trị hao mòn luỹ kế (*)', code: '226', sub2: true, italic: true },
  { id: '227', label: '3. Tài sản cố định vô hình', code: '227', explanation: 'VI.10', sub: true },
  { id: '228', label: '- Nguyên giá', code: '228', sub2: true, italic: true },
  { id: '229', label: '- Giá trị hao mòn luỹ kế (*)', code: '229', sub2: true, italic: true },

  { id: '230', label: 'III- Bất động sản đầu tư', code: '230', explanation: 'VI.12', bold: true, sub: true },
  { id: '231', label: '- Nguyên giá', code: '231', sub2: true, italic: true },
  { id: '232', label: '- Giá trị hao mòn luỹ kế (*)', code: '232', sub2: true, italic: true },

  { id: '240', label: 'IV- Tài sản dở dang dài hạn', code: '240', explanation: 'VI.8', ending: 53968409544, beginning: 46702703250, bold: true, sub: true },
  { id: '241', label: '1. Chi phí sản xuất, kinh doanh dở dang dài hạn', code: '241', sub: true },
  { id: '241-1', label: '- Chi phí sản xuất, kinh doanh dở dang', sub2: true, italic: true },
  { id: '241-2', label: '- Dự phòng giảm giá hàng tồn kho (*)', sub2: true, italic: true },
  { id: '242', label: '2. Chi phí xây dựng cơ bản dở dang', code: '242', ending: 53968409544, beginning: 46702703250, sub: true },

  { id: '250', label: 'V- Đầu tư tài chính dài hạn', code: '250', explanation: 'VI.2c', bold: true, sub: true },
  { id: '251', label: '1. Đầu tư vào công ty con', code: '251', sub: true },
  { id: '252', label: '2. Đầu tư vào công ty liên doanh, liên kết', code: '252', sub: true },
  { id: '253', label: '3. Đầu tư góp vốn vào đơn vị khác', code: '253', sub: true },
  { id: '254', label: '4. Dự phòng đầu tư tài chính dài hạn (*)', code: '254', sub: true },
  { id: '255', label: '5. Đầu tư nắm giữ đến ngày đáo hạn', code: '255', explanation: 'VI.2b', sub: true },
  { id: '255-1', label: '- Tiền gửi có kỳ hạn', sub2: true, italic: true },
  { id: '255-2', label: '- Trái phiếu', sub2: true, italic: true },
  { id: '255-3', label: '- Các khoản đầu tư khác nắm giữ đến ngày đáo hạn', sub2: true, italic: true },

  { id: '260', label: 'VI- Tài sản dài hạn khác', code: '260', ending: 102862148, bold: true, sub: true },
  { id: '261', label: '1. Chi phí trả trước dài hạn', code: '261', explanation: 'VI.13', ending: 102862148, sub: true },
  { id: '262', label: '2. Tài sản thuế thu nhập hoãn lại', code: '262', explanation: 'VI.24', sub: true },
  { id: '263', label: '3. Thiết bị, vật tư, phụ tùng thay thế dài hạn', code: '263', sub: true },
  { id: '263-1', label: '- Thiết bị, phụ tùng thay thế', sub2: true, italic: true },
  { id: '263-2', label: '- Dự phòng giảm giá hàng tồn kho (***)', sub2: true, italic: true },
  { id: '268', label: '4. Tài sản dài hạn khác', code: '268', sub: true },

  // TỔNG CỘNG TÀI SẢN
  { id: '270', label: 'Tổng cộng tài sản (270=100+200)', code: '270', ending: 71551651015, beginning: 62116506522, bold: true },

  // C. NỢ PHẢI TRẢ
  { id: '300', label: 'C- Nợ phải trả', code: '300', ending: 34341689136, beginning: 25834401398, bold: true },
  { id: '310', label: 'I- Nợ ngắn hạn', code: '310', ending: 34341689136, beginning: 25834401398, bold: true, sub: true },
  { id: '311', label: '1. Phải trả cho người bán ngắn hạn', code: '311', ending: 10285218474, sub: true },
  { id: '312', label: '2. Người mua trả tiền trước ngắn hạn', code: '312', sub: true },
  { id: '313', label: '3. Thuế và các khoản phải nộp Nhà nước', code: '313', explanation: 'VI.17', sub: true },
  { id: '314', label: '4. Phải trả người lao động', code: '314', ending: 187375860, beginning: 153253222, sub: true },
  { id: '315', label: '5. Chi phí phải trả ngắn hạn', code: '315', explanation: 'VI.18', sub: true },
  { id: '316', label: '6. Phải trả nội bộ ngắn hạn', code: '316', sub: true },
  { id: '316-1', label: '- PTNB về chênh lệch tỷ giá', sub2: true, italic: true },
  { id: '316-2', label: '- PTNB về chi phí đi vay đủ điều kiện được vốn hóa', sub2: true, italic: true },
  { id: '316-3', label: '- PTNB khác', sub2: true, italic: true },
  { id: '317', label: '7. Phải trả theo tiến độ kế hoạch HĐ xây dựng', code: '317', sub: true },
  { id: '318', label: '8. Doanh thu chưa thực hiện ngắn hạn', code: '318', explanation: 'VI.20', sub: true },
  { id: '319', label: '9. Phải trả ngắn hạn khác', code: '319', ending: 2572798450, beginning: 2533000000, sub: true },
  { id: '319-1', label: '- Phải trả, phải nộp khác', ending: 2572798450, beginning: 2533000000, sub2: true, italic: true },
  { id: '319-2', label: '- Phải thu khác', sub2: true, italic: true },
  { id: '319-3', label: '- Nhận ký quỹ, ký cược', sub2: true, italic: true },
  { id: '320', label: '10. Vay và nợ thuê tài chính ngắn hạn', code: '320', explanation: 'VI.15', ending: 21296296352, beginning: 23148148176, sub: true },
  { id: '320-1', label: '- Vay và nợ thuê tài chính', ending: 21296296352, beginning: 23148148176, sub2: true, italic: true },
  { id: '320-2', label: '- Mệnh giá trái phiếu', sub2: true, italic: true },
  { id: '321', label: '11. Dự phòng phải trả ngắn hạn', code: '321', explanation: 'VI.23', sub: true },
  { id: '322', label: '12. Quỹ khen thưởng, phúc lợi', code: '322', sub: true },
  { id: '323', label: '13. Quỹ bình ổn giá', code: '323', sub: true },
  { id: '324', label: '14. Giao dịch mua bán lại trái phiếu Chính phủ', code: '324', sub: true },

  { id: '330', label: 'II- Nợ dài hạn', code: '330', bold: true, sub: true },
  { id: '331', label: '1. Phải trả người bán dài hạn', code: '331', sub: true },
  { id: '332', label: '2. Người mua trả tiền trước dài hạn', code: '332', sub: true },
  { id: '333', label: '3. Chi phí phải trả dài hạn', code: '333', explanation: 'VI.18', sub: true },
  { id: '334', label: '4. Phải trả nội bộ về vốn kinh doanh', code: '334', sub: true },
  { id: '335', label: '5. Phải trả nội bộ dài hạn', code: '335', sub: true },
  { id: '335-1', label: '- PTNB về chênh lệch tỷ giá', sub2: true, italic: true },
  { id: '335-2', label: '- PTNB về chi phí đi vay đủ điều kiện được vốn hóa', sub2: true, italic: true },
  { id: '335-3', label: '- PTNB khác', sub2: true, italic: true },
  { id: '336', label: '6. Doanh thu chưa thực hiện dài hạn', code: '336', explanation: 'VI.20', sub: true },
  { id: '337', label: '7. Phải trả dài hạn khác', code: '337', sub: true },
  { id: '337-1', label: '- Phải trả phải nộp khác', sub2: true, italic: true },
  { id: '337-2', label: '- Nhận ký quỹ ký cược dài hạn', sub2: true, italic: true },
  { id: '338', label: '8. Vay và nợ thuê tài chính dài hạn', code: '338', explanation: 'VI.15', sub: true },
  { id: '338-1', label: '- Vay và nợ thuê tài chính', sub2: true, italic: true },
  { id: '338-2', label: '- Mệnh giá trái phiếu', sub2: true, italic: true },
  { id: '338-3', label: '- Chiết khấu trái phiếu', sub2: true, italic: true },
  { id: '338-4', label: '- Phụ trội trái phiếu', sub2: true, italic: true },
  { id: '339', label: '9. Trái phiếu chuyển đổi', code: '339', sub: true },
  { id: '340', label: '10. Cổ phiếu ưu đãi', code: '340', sub: true },
  { id: '341', label: '11. Thuế thu nhập hoãn lại phải trả', code: '341', explanation: 'VI.24', sub: true },
  { id: '342', label: '12. Dự phòng phải trả dài hạn', code: '342', explanation: 'VI.23', sub: true },
  { id: '343', label: '13. Quỹ phát triển khoa học và công nghệ', code: '343', sub: true },

  // D. VỐN CHỦ SỞ HỮU
  { id: '400', label: 'D- Vốn chủ sở hữu', code: '400', ending: 37209961879, beginning: 36282105124, bold: true },
  { id: '410', label: 'I- Vốn chủ sở hữu', code: '410', explanation: 'VI.25', ending: 37209961879, beginning: 36282105124, bold: true, sub: true },
  { id: '411', label: '1. Vốn đầu tư của chủ sở hữu', code: '411', ending: 40000000000, beginning: 40000000000, sub: true },
  { id: '411-a', label: '- Cổ phiếu phổ thông có quyền biểu quyết', code: '..a', ending: 40000000000, beginning: 40000000000, sub2: true, italic: true },
  { id: '411-b', label: '- Cổ phiếu ưu đãi', code: '..b', sub2: true, italic: true },
  { id: '411-c', label: '-> Số nhập (DN chưa cổ phần)', ending: 40000000000, beginning: 40000000000, sub2: true, italic: true },
  { id: '412', label: '2. Thặng dư vốn cổ phần', code: '412', sub: true },
  { id: '413', label: '3. Quyền chọn chuyển đổi trái phiếu', code: '413', sub: true },
  { id: '414', label: '4. Vốn khác của chủ sở hữu', code: '414', sub: true },
  { id: '415', label: '5. Cổ phiếu quỹ (*)', code: '415', sub: true },
  { id: '416', label: '6. Chênh lệch đánh giá lại tài sản', code: '416', sub: true },
  { id: '417', label: '7. Chênh lệch tỷ giá hối đoái', code: '417', sub: true },
  { id: '418', label: '8. Quỹ đầu tư phát triển', code: '418', sub: true },
  { id: '419', label: '9. Quỹ hỗ trợ sắp xếp doanh nghiệp', code: '419', sub: true },
  { id: '420', label: '10. Quỹ khác thuộc vốn chủ sở hữu', code: '420', sub: true },
  { id: '421', label: '11. Lợi nhuận sau thuế chưa phân phối', code: '421', ending: -2790038121, beginning: -3717894876, sub: true },
  { id: '421-a', label: '- LNST chưa phân phối luỹ kế đến cuối kỳ trước', code: '..a', ending: -1353917075, beginning: -2281773830, sub2: true, italic: true },
  { id: '421-b', label: '- LNST chưa phân phối kỳ này', code: '..b', ending: -1436121046, beginning: -1436121046, sub2: true, italic: true },
  { id: '422', label: '12. Nguồn vốn đầu tư XDCB', code: '422', sub: true },

  { id: '430', label: 'II- Nguồn kinh phí và quỹ khác', code: '430', bold: true, sub: true },
  { id: '431', label: '1. Nguồn kinh phí', code: '431', sub: true },
  { id: '431-1', label: '- Nguồn kinh phí sự nghiệp', sub2: true, italic: true },
  { id: '431-2', label: '- Chi sự nghiệp (*)', sub2: true, italic: true },
  { id: '432', label: '2. Nguồn kinh phí đã hình thành TSCĐ', code: '432', sub: true },

  // TỔNG CỘNG NGUỒN VỐN
  { id: '440', label: 'Tổng cộng nguồn vốn (440=300+400)', code: '440', ending: 71551651015, beginning: 62116506522, bold: true },
];
