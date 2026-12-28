import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import FilterDropdown from '@/components/common/dropdown/FilterDropdown';
import FunnelIcon from '@/components/icons/common/FunnelIcon';
import { WARNING_STATUS_ROLE } from '@/constants/warningStatus/warningStatus';
import useActionRole from '@/hooks/useRole';
import useToast from '@/hooks/useToast';
import { routerPproductionPlan } from '@/routers/manufacture';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import FilterHeader from './fillter/filterHeader';
import { CaretDownIcon, PlusIcon } from '@/components/icons';
import ExcelIcon from '@/components/icons/common/Excel';
import InfoTooltip from '@/components/UI/common/InfoTooltip';
import { useImportProductionPlanSession } from '../hooks/useImportProductionPlanSession';

const Zoom = dynamic(() => import('@/components/UI/zoomElement/zoomElement'), {
  ssr: false,
});

const Header = props => {
  const dataLang = props?.dataLang;
  const router = useRouter();
  const showToat = useToast();
  const isCheck = props.checkedItems?.length > 0;
  const { is_admin: role, permissions_current: auth } = useSelector(state => state.auth);
  const { checkAdd} = useActionRole(auth, 'production_plans_fmrp');
  const { mutateAsync: createImportSession, isPending: isCreatingImport } = useImportProductionPlanSession();

  const handleOpenImportPlan = async () => {
    if (isCreatingImport) return;
    const newTab = window.open('', '_blank');
    if (newTab) {
      try {
        newTab.document.title = 'Đang mở Import...';
        newTab.document.body.innerHTML =
          '<p style="font-family:sans-serif;padding:24px;color:#334155;">Đang khởi tạo phiên Import kế hoạch sản xuất...</p>';
      } catch {
        // ignore cross-origin/document write errors
      }
    }
    try {
      const res = await createImportSession();
      const openUrl = res?.data?.open_url || res?.open_url;
      if (openUrl && res?.result !== 0 && res?.isSuccess !== 0) {
        if (newTab && !newTab.closed) {
          newTab.location.replace(openUrl);
        } else {
          const opened = window.open(openUrl, '_blank');
          if (!opened) {
            showToat('error', 'Trình duyệt đang chặn mở tab mới, vui lòng bật cho phép popup.');
          }
        }
      } else {
        newTab?.close();
        showToat('error', res?.message || 'Không thể mở trang import kế hoạch sản xuất');
      }
    } catch (err) {
      newTab?.close();
      showToat('error', err?.response?.data?.message || 'Có lỗi xảy ra khi tạo phiên import');
    }
  };

  // breadcrumb
  const breadcrumbItems = [
    {
      label: `Sản xuất`,
      // href: "/",
    },
    {
      label: `Kế hoạch sản xuất`,
    },
  ];
  const stateFilterDropdown = useSelector(state => state.stateFilterDropdown);

  const countActiveFilters = filters => {
    let count = 0;

    Object.entries(filters).forEach(([key, value]) => {
      if (value == null || value === '') return;

      // Nếu là mảng (như idProduct, planStatus)
      if (Array.isArray(value) && value.length > 0) {
        count++;
      }
      // Nếu là object có value (như idClient, valueBr...)
      else if (typeof value === 'object' && value?.value) {
        count++;
      }
      // Nếu là object date range
      else if (key === 'valueDate' && (value?.startDate != null || value?.endDate != null)) {
        count++;
      }
    });

    return count;
  };
  const activeFilterCount = countActiveFilters(props?.isValue);

  const triggerFilterAll = (
    <button
      className={`${stateFilterDropdown?.open || activeFilterCount > 1
          ? 'text-[#0F4F9E] border-[#3276FA] bg-[#EBF5FF]'
          : 'bg-white text-[#9295A4] border-[#D0D5DD] hover:text-[#0F4F9E] hover:bg-[#EBF5FF] hover:border-[#3276FA]'
        } flex items-center space-x-2 border rounded-lg h-full px-3 group custom-transition`}
    >
      <span className='3xl:size-5 size-4 shrink-0'>
        <FunnelIcon className='w-full h-full ' />
      </span>
      <span className={`${stateFilterDropdown?.open || activeFilterCount > 1 ? 'text-[#0F4F9E]' : 'text-[#3A3E4C] group-hover:text-[#0F4F9E]'} text-nowrap 3xl:text-base text-sm custom-transition`}>
        {dataLang?.productions_orders_filter || 'productions_orders_filter'}
      </span>
      {
        activeFilterCount > 0 && <span className='rounded-full bg-[#0F4F9E] text-white text-xs xl:size-5 size-4 flex items-center justify-center'>{activeFilterCount}</span>
      }
      <span className='3xl:size-4 size-3.5 shrink-0'>
        <CaretDownIcon className={`${stateFilterDropdown?.open || activeFilterCount > 1 ? 'rotate-180' : 'rotate-0'} w-full h-full custom-transition`} />
      </span>
    </button>
  );

  return (
    <>
      <div className='flex space-x-1 3xl:text-sm 2xl:text-[11px] xl:text-[10px] lg:text-[10px]'>
        <Breadcrumb items={breadcrumbItems} className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]' />
      </div>
      <div className='flex items-center justify-between'>
        <h2 className='text-title-section text-[#52575E] capitalize font-medium'>
          Kế hoạch sản xuất{' '}
          <InfoTooltip
            content={
              <p>
                Kế hoạch sản xuất là bảng tổng hợp nhu cầu sản phẩm từ <span className='font-bold'>Đơn hàng bán & Kế hoạch nội bộ</span>, giúp bộ phận sản xuất tổng hợp tổng sản lượng và lên lệnh sản
                xuất từ đây.
              </p>
            }
            iconProps={{
              className: '2xl:size-[21px] xl:size-[18px] size-[16px]',
            }}
          />
        </h2>
        <div className='flex items-stretch gap-2'>
          <button
            type='button'
            onClick={handleOpenImportPlan}
            disabled={isCreatingImport}
            className='responsive-text-sm 3xl:py-3 3xl:px-4 py-2 px-3 bg-white hover:bg-primary-07 text-blue-fmrp border border-blue-fmrp rounded-lg transition flex items-center gap-x-2 text-nowrap whitespace-nowrap font-medium disabled:opacity-60 disabled:cursor-not-allowed'
          >
            <ExcelIcon className='3xl:size-5 size-4 text-blue-fmrp' />
            <span>{isCreatingImport ? 'Đang mở...' : 'Import'}</span>
          </button>
          <button
            type='button'
            onClick={() => {
              if (role || checkAdd) {
                if (isCheck) {
                  router.push(routerPproductionPlan.form);
                } else {
                  showToat('error', router.query?.tab == 'plan' ? 'Vui lòng chọn ít nhất một KHNB' : 'Vui lòng chọn ít nhất một đơn hàng');
                }
              } else {
                showToat('error', WARNING_STATUS_ROLE);
              }
            }}
            className='responsive-text-sm 3xl:py-3 3xl:px-4 py-2 px-3 bg-blue-fmrp hover:bg-blue-fmrp text-white rounded-lg btn-animation flex items-center gap-x-2 text-nowrap whitespace-nowrap'
          >
            <p className='flex flex-row justify-center items-center gap-x-1 responsive-text-sm text-sm font-normal whitespace-nowrap'>
              <PlusIcon /> Lập lệnh sản xuất
            </p>
          </button>

          {/* <FilterDropdown
            trigger={triggerFilterAll}
            style={
              {
                // boxShadow:
                //     "0px 20px 24px -4px #10182814, 0px 4px 4px 0px #00000040",
              }
            }
            className='flex flex-col border-[#D8DAE5] rounded-lg 2xl:min-w-[700px] min-w-[550px] w-fit h-fit'
            dropdownId='dropdownFilterMain'
            classNameContainer='min-h-full'
          >
            <div className='3xl:text-xl text-lg text-[#344054] font-medium'>{dataLang?.productions_orders_filter || 'productions_orders_filter'}</div>
            <FilterHeader {...props} onChangeValue={props.onChangeValue} />
          </FilterDropdown> */}
        </div>
      </div>
    </>
  );
};
export default Header;
