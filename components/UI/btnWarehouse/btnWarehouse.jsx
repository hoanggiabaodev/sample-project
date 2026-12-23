import DropdownFilledIcon from "@/components/icons/common/DropdownFilledIcon";
import { useEffect, useRef, useState } from "react";

const ButtonWarehouse = ({
  _HandleChangeInput,
  _HandleUnapprove,
  warehouseman_id,
  id,
  canBrowser = true,
  onDenied,
  unapprovedLabel = "Chưa duyệt",
  approvedLabel = "Đã duyệt",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    if (!canBrowser) {
      onDenied?.();
      return;
    }
    setIsOpen(!isOpen);
  };

  const handleSelect = (value) => {
    if (!canBrowser) {
      onDenied?.();
      return;
    }

    const mockEvent = {
      target: {
        checked: value !== "0",
        value: value
      }
    };
    
    if (value === "0" && _HandleUnapprove) {
      _HandleUnapprove(id);
    } else {
      _HandleChangeInput(id, warehouseman_id, "browser", mockEvent);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        className={`${
          warehouseman_id == "0"
            ? "bg-neutral-01 text-neutral-05 border-border-gray-1"
            : "bg-green-02 text-green-00 border-green-01"
        } 
            border rounded-lg px-1.5 py-1 2xl:px-2 2xl:py-1.5 3xl:px-3 3xl:py-2 flex items-center gap-2 ease-in-out transition-all`}
      >
        <span className="3xl:text-sm 2xl:text-13 xl:text-xs text-11 font-medium whitespace-nowrap">
          {warehouseman_id == "0" ? unapprovedLabel : approvedLabel}
        </span>
        <DropdownFilledIcon
          className={`w-3 h-3 transition-transform duration-300 ${warehouseman_id == "0" ? "text-neutral-02" : "text-green-01"} ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute p-1 mt-1 min-w-[120px] w-fit bg-white rounded-xl z-[999] shadow-[0px_20px_40px_-4px_#919EAB3D,0px_0px_2px_0px_#919EAB3D]">
          <ul className="flex flex-col gap-1">
            <li
              className={`px-1.5 py-2 rounded-lg hover:bg-primary-05 3xl:text-sm 2xl:text-13 xl:text-xs text-11 text-neutral-07 font-normal whitespace-nowrap cursor-pointer flex items-center 
                ${warehouseman_id == "0" ? "bg-primary-05" : ""}`}
              onClick={() => handleSelect("0")}
            >
              <span>{unapprovedLabel}</span>
              {warehouseman_id == "0" && (
                <svg
                  className="h-4 w-4 ml-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </li>
            <li
              className={`px-1.5 py-2 rounded-lg hover:bg-primary-05 3xl:text-sm 2xl:text-13 xl:text-xs text-11 text-neutral-07 font-normal whitespace-nowrap cursor-pointer flex items-center 
                ${warehouseman_id != "0" ? "bg-primary-05" : ""}`}
              onClick={() => handleSelect("1")}
            >
              <span>{approvedLabel}</span>
              {warehouseman_id != "0" && (
                <svg
                  className="h-4 w-4 ml-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ButtonWarehouse;
