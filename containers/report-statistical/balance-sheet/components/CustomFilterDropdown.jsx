import { CaretDownIcon } from '@/components/icons';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import React, { useEffect, useRef, useState } from 'react';

// Component Dropdown bộ lọc gọn theo mẫu UI với Customscrollbar
export const CustomFilterDropdown = ({
  options = [],
  value,
  onChange,
  icon,
  className = 'w-[110px]',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find(opt => String(opt.value) === String(value)) || options[0];

  useEffect(() => {
    const handleClickOutside = event => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type='button'
        onClick={() => setIsOpen(prev => !prev)}
        className='w-full h-[36px] px-2.5 bg-white border border-[#D0D5DD] hover:border-[#3276FA] rounded-lg flex items-center justify-between gap-1.5 shadow-sm transition-colors cursor-pointer outline-none'
      >
        <div className='flex items-center gap-1.5 min-w-0'>
          {icon}
          <span className='text-[13px] 2xl:text-[14px] text-[#171717] font-normal truncate'>
            {selectedOption?.label}
          </span>
        </div>
        <CaretDownIcon
          className={`size-3 text-[#667085] transition-transform flex-shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className='absolute top-full left-0 mt-1 z-50 bg-white border border-[#E4E7EC] rounded-xl shadow-lg min-w-full overflow-hidden py-1'>
          <Customscrollbar className='max-h-56 overflow-auto'>
            {options.map(opt => {
              const isSelected = String(opt.value) === String(value);
              return (
                <div
                  key={opt.value}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`px-3 py-1.5 text-[13px] cursor-pointer transition-colors flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#EBF3FF] text-blue-fmrp font-medium'
                      : 'text-[#171717] hover:bg-[#F2F4F7]'
                  }`}
                >
                  <span>{opt.label}</span>
                </div>
              );
            })}
          </Customscrollbar>
        </div>
      )}
    </div>
  );
};

