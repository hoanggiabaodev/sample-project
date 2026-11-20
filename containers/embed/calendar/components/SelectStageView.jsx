import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { useLookupStagesByStatus } from '@/hooks/common/useStages';
import React, { useMemo, useState } from 'react';

export const FINISHED_STAGES = [
  'Xả tôn, xả lưới, xả giấy',
  'Dập dằn',
  'Đóng gói thành phẩm',
];

export const SEMI_FINISHED_STAGES = [
  'Dập nắp lỗ nhỏ',
  'Dập nắp lỗ giữa',
  'Cắt , dán nỉ',
  'Quấn chỉ',
  'Sấy giấy',
  'Dập nắp',
  'Dập nắp lỗ lớn',
  'In nắp lỗ nhỏ',
  'dán ron lỗ lớn',
  'Xả lưới ngoài',
];

export const SelectStageView = ({
  currentStage,
  onSelectStage,
  onBack,
}) => {
  // Khi mở lên mặc định là tab Thành phẩm
  const [activeTab, setActiveTab] = useState('finished');
  const [selectedStage, setSelectedStage] = useState(currentStage || 'Dập nắp lỗ giữa');

  // Param status theo yêu cầu:
  // - tab thành phẩm: truyền 'products' vô status
  // - tab bán thành phẩm: truyền 'semi_products' vô status
  const statusParam = activeTab === 'finished' ? 'products' : 'semi_products';

  const { data: stagesData, isLoading } = useLookupStagesByStatus(statusParam);

  const stageList = useMemo(() => {
    const apiList = Array.isArray(stagesData?.data?.stages)
      ? stagesData.data.stages
      : Array.isArray(stagesData?.stages)
        ? stagesData.stages
        : Array.isArray(stagesData?.data)
          ? stagesData.data
          : null;

    if (apiList && apiList.length > 0) {
      return apiList.map((item, idx) => {
        if (typeof item === 'string') {
          return { id: item, name: item };
        }
        return {
          id: item.id ?? item.stage_id ?? idx,
          name: item.name || item.stage_name || item.title || item.code || `Công đoạn ${idx + 1}`,
          code: item.code,
          raw: item,
        };
      });
    }

    // Fallback dữ liệu mặc định nếu API rỗng/chưa có
    const fallbackList = activeTab === 'finished' ? FINISHED_STAGES : SEMI_FINISHED_STAGES;
    return fallbackList.map((name, idx) => ({ id: `default-${idx}`, name }));
  }, [stagesData, activeTab]);

  const handleConfirm = () => {
    if (selectedStage) {
      const stageObj = typeof selectedStage === 'object' && selectedStage !== null
        ? selectedStage
        : stageList.find(s => s.name === selectedStage) || { name: selectedStage, id: 2 };
      onSelectStage(stageObj);
    }
  };

  const isCardSelected = (item) => {
    if (!selectedStage) return false;
    // Chuẩn hóa so sánh không phân biệt 'lỗ' hay 'lõ' nếu cần
    const norm = str => (str || '').toLowerCase().replace(/õ/g, 'ỗ').trim();
    const selName = typeof selectedStage === 'string' ? selectedStage : selectedStage?.name || '';
    return norm(item.name) === norm(selName) || (selectedStage?.id && item.id === selectedStage.id);
  };

  return (
    <div className='flex-1 flex flex-col min-h-0 bg-[#F5F8FC]'>
      {/* 1. HEADER CHỌN CÔNG ĐOẠN (CAO 70PX) */}
      {/* <div className='w-full h-[70px] bg-[#41B2EE] px-4 flex items-center justify-between shrink-0 shadow-xs relative'>
        <button
          type='button'
          onClick={onBack}
          className='text-white p-1 hover:bg-white/20 rounded-full transition-colors cursor-pointer shrink-0 -ml-1 z-10'
          title='Quay lại'
        >
          <svg
            className='size-6'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2.4'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <path d='m15 18-6-6 6-6' />
          </svg>
        </button>

        <h1 className='text-white text-[19px] 2xl:text-[21px] font-bold tracking-tight absolute inset-x-0 text-center pointer-events-none'>
          Chọn Công Đoạn
        </h1>

        <div className='w-6 shrink-0' />
      </div> */}

      {/* 2. NỘI DUNG CHỌN CÔNG ĐOẠN */}
      {/* Phần cố định: Tiêu đề & Tab (không scroll) */}
      <div className='shrink-0 px-4 pt-4'>
        {/* Thanh tiêu đề & nút Tiếp tục */}
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-[#1E293B] text-[16px] font-bold'>
            Chọn công đoạn làm việc
          </h2>
          <button
            type='button'
            onClick={handleConfirm}
            className='bg-[#3BACEE] hover:bg-[#2FA4E8] text-white font-bold text-[14px] px-5 py-2 rounded-xl shadow-xs transition-transform active:scale-95 cursor-pointer'
          >
            Tiếp tục
          </button>
        </div>

        {/* Segmented Tab: Thành phẩm / Bán thành phẩm */}
        <div className='w-full bg-[#E2E8F0]/80 p-1 rounded-2xl flex items-center mb-4'>
          <button
            type='button'
            onClick={() => setActiveTab('finished')}
            className={`w-1/2 py-2 text-center text-[13.5px] 2xl:text-[14px] font-bold rounded-xl transition-all cursor-pointer ${activeTab === 'finished'
                ? 'bg-white text-[#3BACEE] shadow-xs'
                : 'text-[#64748B] hover:text-[#334155]'
              }`}
          >
            Thành phẩm
          </button>
          <button
            type='button'
            onClick={() => setActiveTab('semi_finished')}
            className={`w-1/2 py-2 text-center text-[13.5px] 2xl:text-[14px] font-bold rounded-xl transition-all cursor-pointer ${activeTab === 'semi_finished'
                ? 'bg-white text-[#3BACEE] shadow-xs'
                : 'text-[#64748B] hover:text-[#334155]'
              }`}
          >
            Bán thành phẩm
          </button>
        </div>
      </div>

      {/* Phần cuộn: Chỉ cuộn danh sách các thẻ công đoạn */}
      <Customscrollbar className='flex-1 min-h-0 px-4 pb-4'>
        {/* Lưới danh sách các thẻ công đoạn (2 cột) */}
        <div className='grid grid-cols-2 gap-3.5 pb-6'>
          {isLoading ? (
            <div className='col-span-2 flex flex-col items-center justify-center py-16 gap-3'>
              <div className='size-8 border-[3px] border-[#3BACEE] border-t-transparent rounded-full animate-spin' />
              <span className='text-[13px] font-medium text-[#64748B]'>
                Đang tải danh sách công đoạn...
              </span>
            </div>
          ) : stageList.length === 0 ? (
            <div className='col-span-2 text-center py-12 text-[#94A3B8] text-[14px] font-medium'>
              Không có công đoạn nào
            </div>
          ) : (
            stageList.map(item => {
              const selected = isCardSelected(item);
              return (
                <div
                  key={item.id || item.name}
                  onClick={() => setSelectedStage(item)}
                  className={`rounded-2xl p-4 flex flex-col items-center justify-center min-h-[96px] cursor-pointer transition-all active:scale-[0.98] ${selected
                      ? 'border-2 border-[#3BACEE] bg-[#F0F9FF] shadow-xs'
                      : 'border border-transparent bg-white shadow-xs hover:border-slate-200'
                    }`}
                >
                  {/* Nút radio tròn ở phía trên */}
                  <div
                    className={`size-5 rounded-full flex items-center justify-center mb-2.5 transition-colors ${selected
                        ? 'bg-[#3BACEE] border-2 border-[#3BACEE] text-white shadow-xs'
                        : 'border-2 border-[#CBD5E1] bg-white'
                      }`}
                  >
                    {selected && (
                      <svg
                        className='size-3 stroke-[3]'
                        viewBox='0 0 24 24'
                        fill='none'
                        stroke='currentColor'
                      >
                        <path strokeLinecap='round' strokeLinejoin='round' d='m4.5 12.75 6 6 9-13.5' />
                      </svg>
                    )}
                  </div>

                  {/* Tên công đoạn */}
                  <span
                    className={`text-[14.5px] 2xl:text-[15.5px] text-center leading-snug ${selected
                        ? 'font-bold text-[#3BACEE]'
                        : 'font-medium text-[#334155]'
                      }`}
                  >
                    {item.name}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </Customscrollbar>
    </div>
  );
};

