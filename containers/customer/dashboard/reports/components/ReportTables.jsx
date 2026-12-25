import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';

const toNumber = value => Number(String(value ?? 0).replace(/[^\d.-]/g, '')) || 0;
const formatNumber = value => toNumber(value).toLocaleString('vi-VN');

const ORDER_STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'processing', label: 'Chờ giao / Đang xử lý' },
  { value: 'delivering', label: 'Đang giao một phần' },
  { value: 'delivered', label: 'Đã giao đủ' },
];

const TIMELINESS_OPTIONS = [
  { value: 'all', label: 'Tất cả tiến độ' },
  { value: 'early', label: 'Giao sớm' },
  { value: 'on_time', label: 'Đúng hạn' },
  { value: 'late', label: 'Trễ hạn' },
];

const selectStyles = {
  control: base => ({ ...base, minHeight: 42, height: 42, borderRadius: '8px', cursor: 'pointer' }),
  option: base => ({ ...base, cursor: 'pointer' }),
};

export const OrdersReportTable = ({
  tableData,
  loading,
  search,
  onSearchChange,
  status,
  onStatusChange,
  page,
  limit,
  onPageChange,
}) => {
  const rows = Array.isArray(tableData?.items) ? tableData.items : Array.isArray(tableData) ? tableData : [];
  const total = Number(tableData?.pagination?.total ?? tableData?.total ?? rows.length);

  return (
    <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-[#173A69]">Danh sách đơn hàng</h3>
        <div className="flex flex-wrap items-center gap-2">
          <SearchComponent
            placeholder="Tìm mã đơn hàng..."
            value={search}
            onChange={e => onSearchChange(e?.target?.value || '')}
            openWidth={240}
            alwaysOpen
          />
          <SelectComponent
            options={ORDER_STATUS_OPTIONS}
            value={ORDER_STATUS_OPTIONS.find(o => o.value === status) || ORDER_STATUS_OPTIONS[0]}
            onChange={sel => onStatusChange(sel?.value || 'all')}
            isClearable={false}
            className="!min-w-[180px]"
            styles={selectStyles}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loading className="h-32" color="#0f4f9e" />
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="h-9 bg-[#F5F8FB] font-medium text-[#536F8E]">
                <th className="px-3">Mã đơn hàng</th>
                <th className="px-3">Ngày đặt</th>
                <th className="px-3 text-center">Số SP</th>
                <th className="px-3 text-right">Tổng SL</th>
                <th className="px-3 text-right">SL đã giao</th>
                <th className="px-3 text-center">Tiến độ</th>
                <th className="px-3 text-right">Tổng tiền</th>
                <th className="px-3 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F5] text-[#315A92]">
              {rows.length > 0 ? (
                rows.map((row, idx) => {
                  const pct = Math.max(0, Math.min(100, toNumber(row.progress_percent)));
                  return (
                    <tr key={row.id || row.reference_no || idx} className="h-10 hover:bg-[#F8FBFF]">
                      <td className="px-3 font-medium text-[#0875F5]">{row.reference_no || '-'}</td>
                      <td className="px-3">{row.date_formatted || row.date || '-'}</td>
                      <td className="px-3 text-center">{formatNumber(row.count_items)}</td>
                      <td className="px-3 text-right">{formatNumber(row.total_quantity)}</td>
                      <td className="px-3 text-right">{formatNumber(row.delivered_quantity)}</td>
                      <td className="px-3">
                        <div className="flex items-center justify-center gap-2">
                          <div className="h-2 w-16 overflow-hidden rounded-full bg-[#EDF2F7]">
                            <div className="h-full rounded-full bg-[#22C55E]" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-[11px]">{formatNumber(pct)}%</span>
                        </div>
                      </td>
                      <td className="px-3 text-right font-medium">{formatNumber(row.grand_total)} đ</td>
                      <td className="px-3 text-center">
                        <span
                          className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                          style={{
                            color: row.status_color || '#3B82F6',
                            backgroundColor: `${row.status_color || '#3B82F6'}1A`,
                          }}
                        >
                          {row.status_label || row.status || '-'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-6">
                    <NoData type="table" titleText="Không có dữ liệu đơn hàng" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {total > limit && (
        <div className="mt-3 flex justify-end">
          <Pagination postsPerPage={limit} totalPosts={total} paginate={onPageChange} currentPage={page} />
        </div>
      )}
    </div>
  );
};

export const ProductsReportTable = ({
  tableData,
  categoryOptions = [],
  loading,
  search,
  onSearchChange,
  categoryId,
  onCategoryChange,
  sortBy,
  sortOptions,
  onSortChange,
  page,
  limit,
  onPageChange,
}) => {
  const rows = Array.isArray(tableData?.items) ? tableData.items : Array.isArray(tableData) ? tableData : [];
  const total = Number(tableData?.pagination?.total ?? tableData?.total ?? rows.length);

  const catOptions = [{ value: '', label: 'Tất cả danh mục' }, ...categoryOptions];

  return (
    <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-[#173A69]">Chi tiết sản phẩm đã mua</h3>
        <div className="flex flex-wrap items-center gap-2">
          <SearchComponent
            placeholder="Tìm mã / tên SP..."
            value={search}
            onChange={e => onSearchChange(e?.target?.value || '')}
            openWidth={220}
            alwaysOpen
          />
          {categoryOptions.length > 0 && (
            <SelectComponent
              options={catOptions}
              value={catOptions.find(o => String(o.value) === String(categoryId || '')) || catOptions[0]}
              onChange={sel => onCategoryChange(sel?.value || '')}
              isClearable={false}
              className="!min-w-[165px]"
              styles={selectStyles}
            />
          )}
          <SelectComponent
            options={sortOptions}
            value={sortOptions.find(o => o.value === sortBy) || sortOptions[0]}
            onChange={sel => onSortChange(sel?.value || 'quantity')}
            isClearable={false}
            className="!min-w-[145px]"
            styles={selectStyles}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loading className="h-32" color="#0f4f9e" />
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-xs">
            <thead>
              <tr className="h-9 bg-[#F5F8FB] font-medium text-[#536F8E]">
                <th className="px-3">Mã SP</th>
                <th className="px-3">Tên sản phẩm</th>
                <th className="px-3">Danh mục</th>
                <th className="px-3 text-center">Số đơn</th>
                <th className="px-3 text-right">SL đặt</th>
                <th className="px-3 text-right">SL đã giao</th>
                <th className="px-3 text-right">Còn lại</th>
                <th className="px-3 text-center">Tỷ lệ giao</th>
                <th className="px-3 text-right">Giá TB</th>
                <th className="px-3 text-right">Tổng tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F5] text-[#315A92]">
              {rows.length > 0 ? (
                rows.map((row, idx) => (
                  <tr key={row.code || row.product_id || idx} className="h-10 hover:bg-[#F8FBFF]">
                    <td className="px-3 font-medium text-[#0875F5]">{row.code || '-'}</td>
                    <td className="px-3 font-medium">{row.name || '-'}</td>
                    <td className="px-3 text-[#647B95]">{row.category_name || '-'}</td>
                    <td className="px-3 text-center">{formatNumber(row.order_count)}</td>
                    <td className="px-3 text-right">{formatNumber(row.quantity_ordered)}</td>
                    <td className="px-3 text-right text-[#16A34A]">{formatNumber(row.quantity_delivered)}</td>
                    <td className="px-3 text-right text-[#EF4444]">{formatNumber(row.quantity_remaining)}</td>
                    <td className="px-3 text-center">{formatNumber(row.fulfillment_rate_percent)}%</td>
                    <td className="px-3 text-right">{formatNumber(row.avg_price)} đ</td>
                    <td className="px-3 text-right font-semibold">{formatNumber(row.total_amount)} đ</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-6">
                    <NoData type="table" titleText="Không có dữ liệu sản phẩm" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {total > limit && (
        <div className="mt-3 flex justify-end">
          <Pagination postsPerPage={limit} totalPosts={total} paginate={onPageChange} currentPage={page} />
        </div>
      )}
    </div>
  );
};

export const DeliveriesReportTable = ({
  tableData,
  loading,
  search,
  onSearchChange,
  timeliness,
  onTimelinessChange,
  page,
  limit,
  onPageChange,
}) => {
  const rows = Array.isArray(tableData?.items) ? tableData.items : Array.isArray(tableData) ? tableData : [];
  const total = Number(tableData?.pagination?.total ?? tableData?.total ?? rows.length);

  return (
    <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-[#173A69]">Danh sách phiếu giao hàng</h3>
        <div className="flex flex-wrap items-center gap-2">
          <SearchComponent
            placeholder="Tìm mã phiếu / đơn hàng..."
            value={search}
            onChange={e => onSearchChange(e?.target?.value || '')}
            openWidth={240}
            alwaysOpen
          />
          <SelectComponent
            options={TIMELINESS_OPTIONS}
            value={TIMELINESS_OPTIONS.find(o => o.value === timeliness) || TIMELINESS_OPTIONS[0]}
            onChange={sel => onTimelinessChange(sel?.value || 'all')}
            isClearable={false}
            className="!min-w-[165px]"
            styles={selectStyles}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loading className="h-32" color="#0f4f9e" />
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-xs">
            <thead>
              <tr className="h-9 bg-[#F5F8FB] font-medium text-[#536F8E]">
                <th className="px-3">Mã phiếu giao</th>
                <th className="px-3">Mã đơn hàng</th>
                <th className="px-3">Ngày giao</th>
                <th className="px-3 text-center">Số SP</th>
                <th className="px-3 text-right">Tổng SL</th>
                <th className="px-3 text-right">Tổng tiền</th>
                <th className="px-3 text-center">Mặt hàng trễ</th>
                <th className="px-3 text-center">Tiến độ</th>
                <th className="px-3 text-center">Trạng thái kho</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F5] text-[#315A92]">
              {rows.length > 0 ? (
                rows.map((row, idx) => (
                  <tr key={row.id || row.reference_no || idx} className="h-10 hover:bg-[#F8FBFF]">
                    <td className="px-3 font-medium text-[#0875F5]">{row.reference_no || '-'}</td>
                    <td className="px-3">{row.order_code || '-'}</td>
                    <td className="px-3">{row.date_formatted || row.date || '-'}</td>
                    <td className="px-3 text-center">{formatNumber(row.count_items)}</td>
                    <td className="px-3 text-right">{formatNumber(row.total_quantity)}</td>
                    <td className="px-3 text-right font-medium">{formatNumber(row.grand_total)} đ</td>
                    <td className="px-3 text-center">
                      <span className={toNumber(row.late_items_count) > 0 ? 'font-semibold text-[#EF4444]' : ''}>
                        {formatNumber(row.late_items_count)}
                      </span>
                    </td>
                    <td className="px-3 text-center">
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          color: row.timeliness_color || '#22C55E',
                          backgroundColor: `${row.timeliness_color || '#22C55E'}1A`,
                        }}
                      >
                        {row.timeliness_label || '-'}
                      </span>
                    </td>
                    <td className="px-3 text-center">{row.warehouse_status_label || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-6">
                    <NoData type="table" titleText="Không có dữ liệu giao hàng" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {total > limit && (
        <div className="mt-3 flex justify-end">
          <Pagination postsPerPage={limit} totalPosts={total} paginate={onPageChange} currentPage={page} />
        </div>
      )}
    </div>
  );
};

