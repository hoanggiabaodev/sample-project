import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { ColumnTablePopup, GeneralInformation } from '@/components/UI/common/TablePopup';
import TagBranch from '@/components/UI/common/Tag/TagBranch';
import { TagWarehouse } from '@/components/UI/common/Tag/TagWarehouse';
import CustomAvatar from '@/components/UI/common/user/CustomAvatar';
import Loading from '@/components/UI/loading/loading';
import ExpandableContent from '@/components/UI/more';
import NoData from '@/components/UI/noData/nodata';
import PopupCustom from '@/components/UI/popup';
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import useFeature from '@/hooks/useConfigFeature';
import useSetingServer from '@/hooks/useConfigNumber';
import { formatMoment } from '@/utils/helpers/formatMoment';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { useState } from 'react';
import ModalImage from 'react-modal-image';
import { useImportToOtherDetail } from '../hooks/useImportToOther';

const PopupDetail = ({ id, name, dataLang = {}, className }) => {
  const [open, sOpen] = useState(false);
  const dataSeting = useSetingServer();

  const { data, isFetching } = useImportToOtherDetail(open, id);

  const formatNumber = number => formatNumberConfig(+number, dataSeting);

  const { dataMaterialExpiry, dataProductExpiry, dataProductSerial } = useFeature();

  const items = Array.isArray(data?.items) ? data.items : [];
  const totalQuantity = items.reduce((total, item) => total + Number(item.quantity || 0), 0);

  const showSerial =
    dataProductSerial?.is_enable == '1' ||
    items.some(e => e?.serial != null && e?.serial !== '');
  const showLotDate =
    dataMaterialExpiry?.is_enable == '1' ||
    dataProductExpiry?.is_enable == '1' ||
    items.some(e => (e?.lot != null && e?.lot !== '') || Boolean(e?.expiration_date));

  const tableGridCols = [
    'minmax(220px, 3fr)',
    'minmax(95px, 1.1fr)',
    ...(showSerial ? ['minmax(85px, 1fr)'] : []),
    ...(showLotDate ? ['minmax(85px, 1fr)', 'minmax(95px, 1.1fr)'] : []),
    'minmax(65px, 0.8fr)',
    'minmax(75px, 0.9fr)',
    'minmax(140px, 2fr)',
  ].join(' ');
  const totalLabelSpan = 3 + (showSerial ? 1 : 0) + (showLotDate ? 2 : 0);

  return (
    <PopupCustom
      title='Chi tiết nhập kho khác'
      button={name}
      onClickOpen={() => sOpen(true)}
      open={open}
      onClose={() => sOpen(false)}
      classNameBtn={
        className ||
        'responsive-text-sm font-medium text-center text-[#0F4F9E] hover:text-[#5599EC] transition-all ease-linear cursor-pointer'
      }
    >
      <div className='flex items-center space-x-4 my-2 border-[#E7EAEE] border-opacity-70 border-b-[1px]'></div>
      <div className='space-x-5 3xl:w-[1200px] 2xl:w-[1150px] w-[1100px] 3xl:h-auto 2xl:h-auto xl:h-[540px] h-[500px]'>
        <div>
          <div className='3xl:w-[1200px] 2xl:w-[1150px] w-[1100px]'>
            <Customscrollbar className='min:h-[170px] h-[72%] max:h-[100px] overflow-auto pb-1'>
              <GeneralInformation dataLang={dataLang} />
              <div className='grid grid-cols-9 min-h-[100px] px-2 items-center bg-zinc-50'>
                <div className='col-span-3'>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>{dataLang?.import_day_vouchers || 'Ngày chứng từ'}</h3>
                    <h3 className='text-[13px] font-medium'>
                      {data?.date != null ? formatMoment(data?.date, FORMAT_MOMENT.DATE_SLASH_LONG) : ''}
                    </h3>
                  </div>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>{dataLang?.import_code_vouchers || 'Mã chứng từ'}</h3>
                    <h3 className='text-[13px] font-medium text-blue-600 capitalize'>{data?.code || name}</h3>
                  </div>
                </div>
                <div className='col-span-3'>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>{dataLang?.production_warehouse_LSX || 'Số LSX chi tiết'}</h3>
                    <h3 className='text-[13px] font-medium'>-</h3>
                  </div>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>{dataLang?.import_from_browse || 'Duyệt kho'}</h3>
                    <div className='flex flex-wrap items-center gap-2'>
                      <TagWarehouse
                        data={{
                          warehouseman_id: String(data?.is_warehouse_confirmed ?? data?.warehouse_status?.id ?? 0),
                        }}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>Kho nhập</h3>
                    <h3 className='text-[13px] font-medium capitalize'>
                      {data?.warehouse?.name || '-'}
                    </h3>
                  </div>
                </div>
                <div className='col-span-3'>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>Tổng số lượng</h3>
                    <h3 className='text-[13px] font-medium'>{formatNumber(data?.total_quantity ?? totalQuantity)}</h3>
                  </div>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>{dataLang?.production_warehouse_creator || 'Người tạo'}</h3>
                    <div className='flex items-center gap-2'>
                      <CustomAvatar
                        data={data}
                        profileImage={data?.created_by?.profile_image}
                        fullName={data?.created_by?.name}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 my-2 font-medium'>
                    <h3 className='text-[13px]'>{dataLang?.import_branch || 'Chi nhánh'}</h3>
                    <TagBranch className='w-fit'>{data?.branch?.name || '-'}</TagBranch>
                  </div>
                </div>
              </div>

              <div className='w-[100%]'>
                <div
                  className='grid items-center bg-[#F7F8F9] py-2 border-b border-[#E7EAEE] text-[12px] font-semibold text-[#667085] uppercase'
                  style={{ gridTemplateColumns: tableGridCols }}
                >
                  <ColumnTablePopup>{dataLang?.import_detail_items || 'Mặt hàng'}</ColumnTablePopup>
                  <ColumnTablePopup>Vị trí nhập</ColumnTablePopup>
                  {showSerial && <ColumnTablePopup>Serial</ColumnTablePopup>}
                  {showLotDate && (
                    <>
                      <ColumnTablePopup>Lot</ColumnTablePopup>
                      <ColumnTablePopup>{dataLang?.warehouses_detail_date || 'Date'}</ColumnTablePopup>
                    </>
                  )}
                  <ColumnTablePopup>{'ĐVT'}</ColumnTablePopup>
                  <ColumnTablePopup>{dataLang?.recall_revenueQty || 'Số lượng'}</ColumnTablePopup>
                  <ColumnTablePopup>{dataLang?.import_from_note || 'Ghi chú'}</ColumnTablePopup>
                </div>

                {isFetching ? (
                  <Loading className='max-h-28' color='#0f4f9e' />
                ) : items.length > 0 ? (
                  <Customscrollbar className='min-h-[150px] max-h-[170px] 2xl:max-h-[250px]' alwaysShowScrollbar>
                    <div className='divide-y divide-slate-200 min:h-[170px] max:h-[170px]'>
                      {items.map(e => (
                        <div
                          className='grid items-center border-b hover:bg-slate-50'
                          style={{ gridTemplateColumns: tableGridCols }}
                          key={e.id?.toString()}
                        >
                          <h6 className='text-[13px] px-2 py-2 text-left'>
                            <div className='flex items-center gap-2'>
                              <div>
                                {e?.image != null ? (
                                  <ModalImage
                                    small={e.image}
                                    large={e.image}
                                    alt='Product Image'
                                    className='custom-modal-image object-cover rounded w-[50px] h-[60px] mx-auto'
                                  />
                                ) : (
                                  <div className='w-[50px] h-[60px] object-cover mx-auto'>
                                    <ModalImage
                                      small='/icon/noimagelogo.png'
                                      large='/icon/noimagelogo.png'
                                      className='object-contain w-full h-full p-1 rounded'
                                    />
                                  </div>
                                )}
                              </div>
                              <div>
                                <h6 className='text-[13px] text-left font-medium capitalize'>{e?.item_name}</h6>
                                <h6 className='text-[12px] text-left text-blue-600'>{e?.item_code}</h6>
                                <h6 className='text-[12px] text-left text-slate-500'>{e?.variant_name}</h6>
                              </div>
                            </div>
                          </h6>
                          <h6 className='text-[13px] px-2 py-2 text-center break-words font-medium'>
                            {e?.location?.name || '-'}
                          </h6>
                          {showSerial && (
                            <h6 className='text-[13px] px-2 py-2 text-center break-words font-medium'>
                              {e?.serial || '-'}
                            </h6>
                          )}
                          {showLotDate && (
                            <>
                              <h6 className='text-[13px] px-2 py-2 text-center break-words font-medium'>
                                {e?.lot || '-'}
                              </h6>
                              <h6 className='text-[13px] px-2 py-2 text-center break-words font-medium'>
                                {e?.expiration_date
                                  ? formatMoment(e.expiration_date, FORMAT_MOMENT.DATE_SLASH_LONG)
                                  : '-'}
                              </h6>
                            </>
                          )}
                          <h6 className='text-[13px] py-2 font-medium text-center break-words'>
                            {e?.unit_name || '-'}
                          </h6>
                          <h6 className='text-[13px] py-2 font-medium text-center mr-1'>
                            {formatNumber(e?.quantity)}
                          </h6>
                          <h6 className='text-[13px] py-2 font-medium text-left ml-3.5'>
                            {e?.note != null ? <ExpandableContent content={e.note} /> : ''}
                          </h6>
                        </div>
                      ))}
                    </div>
                  </Customscrollbar>
                ) : (
                  <NoData />
                )}
              </div>

              <div
                className='grid items-center border-[#E7EAEE] border-opacity-70 border-y-[1px] z-10'
                style={{ gridTemplateColumns: tableGridCols }}
              >
                <h2
                  className='font-medium p-2 text-[13px]'
                  style={{ gridColumn: `span ${totalLabelSpan} / span ${totalLabelSpan}` }}
                >
                  {dataLang?.purchase_total || 'Tổng cộng'}
                </h2>
                <div className='text-center font-semibold text-[13px] mr-1'>
                  {formatNumber(totalQuantity)}
                </div>
                <div />
              </div>
              <div className='sticky bottom-0 z-10 grid flex-col justify-between grid-cols-12 mt-2'>
                <div className='col-span-7'>
                  <h3 className='text-[13px] p-1'>{dataLang?.returns_reason || 'Lý do / Ghi chú'}</h3>
                  <textarea
                    className='resize-none text-[13px] scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100 placeholder:text-slate-300 w-[90%] min-h-[90px] max-h-[90px] bg-[#ffffff] rounded-[5.5px] text-[#52575E] font-normal p-1 outline-none'
                    disabled
                    value={data?.note || ''}
                  />
                </div>
                <div className='col-span-2 space-y-1 text-right'>
                  <div className='font-medium text-left text-[13px]'>
                    <h3>{dataLang?.production_warehouse_totalItem || 'Tổng mặt hàng'}</h3>
                  </div>
                  <div className='font-medium text-left text-[13px]'>
                    <h3>Tổng số lượng nhập</h3>
                  </div>
                </div>
                <div className='col-span-3 space-y-1 text-right'>
                  <div className='font-medium mr-2.5'>
                    <h3 className='text-right text-blue-600 text-[13px]'>
                      {formatNumber(data?.total_items ?? items.length)}
                    </h3>
                  </div>
                  <div className='font-medium mr-2.5'>
                    <h3 className='text-right text-blue-600 text-[13px]'>
                      {formatNumber(totalQuantity)}
                    </h3>
                  </div>
                </div>
              </div>
            </Customscrollbar>
          </div>
        </div>
      </div>
    </PopupCustom>
  );
};

export default PopupDetail;
