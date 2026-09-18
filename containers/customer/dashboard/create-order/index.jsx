import { ArrowLeft2, TickCircle } from 'iconsax-react';
import { useState } from 'react';
import { useRouter } from 'next/router';

import PageLayout from '../components/PageLayout';
import { DEFAULT_SELECTED, STEPS } from './components/data';
import StepComplete from './components/StepComplete';
import StepConfirm from './components/StepConfirm';
import StepOrderInfo from './components/StepOrderInfo';
import StepSelectProduct from './components/StepSelectProduct';

/* =========================================================
 * COMPONENT
 * ======================================================= */

const CreateOrder = () => {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);

  const [selectedProducts, setSelectedProducts] =
    useState(DEFAULT_SELECTED);

  const [orderType, setOrderType] =
    useState('manual');

  const [orderInfo, setOrderInfo] = useState({
    orderCode: 'DH250916001',
    orderDate: '16/09/2026',
    deliveryDate: '25/09/2026',
    deliveryAddress:
      '123 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh',

    customerName: 'Nguyễn Văn An',
    companyName: 'Công ty TNHH ABC',

    phone: '028 1234 5678',
    email: 'an.nguyen@abc.com',

    note: '',
  });

  /* =========================================================
   * PRODUCT
   * ======================================================= */

  const handleSelectProduct = product => {
    const existed = selectedProducts.some(
      item => item.id === product.id
    );

    if (existed) return;

    setSelectedProducts(prev => [
      ...prev,
      {
        id: product.id,
        code: product.code,
        name: product.name,
        unit: product.unit,
        quantity: 1,
        deliveryDate: '',
      },
    ]);
  };

  const handleRemoveProduct = id => {
    setSelectedProducts(prev =>
      prev.filter(item => item.id !== id)
    );
  };

  const handleChangeProduct = (
    id,
    field,
    value
  ) => {
    setSelectedProducts(prev =>
      prev.map(item =>
        item.id === id
          ? {
            ...item,
            [field]: value,
          }
          : item
      )
    );
  };

  /* =========================================================
   * ORDER INFO
   * ======================================================= */

  const updateOrderInfo = (
    field,
    value
  ) => {
    setOrderInfo(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  /* =========================================================
   * STEP
   * ======================================================= */

  const handleNext = () => {
    if (
      currentStep === 1 &&
      !selectedProducts.length
    ) {
      return;
    }

    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);

      return;
    }

    router.back();
  };

  const handleCreateNewOrder = () => {
    setCurrentStep(1);

    setSelectedProducts([]);

    setOrderType('manual');

    setOrderInfo(prev => ({
      ...prev,

      orderCode: 'DH250916002',

      note: '',
    }));
  };

  /* =========================================================
   * STEPPER
   * ======================================================= */

  const renderStepper = () => (
    <div className="mt-5 flex w-full items-center">
      {STEPS.map((step, index) => {
        const active =
          currentStep === step.number;

        const completed =
          currentStep > step.number;

        return (
          <div
            key={step.number}
            className={`flex items-center ${index !== STEPS.length - 1
              ? 'flex-1'
              : ''
              }`}
          >
            <div className="flex shrink-0 items-center gap-3">
              <div className={`flex size-8 items-center justify-center rounded-full text-[14px] font-semibold transition-all ${active ? 'bg-[#0875F5] text-white' : completed ? 'bg-[#DCEEFF] text-[#0875F5]' : 'bg-[#E7EDF4] text-[#637B97]'}`}>
                {completed ? (
                  <TickCircle
                    size={17}
                    variant="Bold"
                  />
                ) : (
                  step.number
                )}
              </div>

              <span
                className={`whitespace-nowrap text-[15px] font-medium ${active ? 'text-[#0875F5]' : completed ? 'text-[#405F80]' : 'text-[#607792]'}
                `}
              >
                {step.label}
              </span>
            </div>

            {index !==
              STEPS.length - 1 && (
                <div className={`mx-5 h-px flex-1 ${currentStep > step.number ? 'bg-[#87BFFF]' : 'bg-[#D5E0EB]'} `} />
              )}
          </div>
        );
      })}
    </div>
  );

  /* =========================================================
   * RENDER STEP
   * ======================================================= */

  const renderContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <StepSelectProduct
            selectedProducts={
              selectedProducts
            }
            onSelectProduct={
              handleSelectProduct
            }
            onRemoveProduct={
              handleRemoveProduct
            }
            onChangeProduct={
              handleChangeProduct
            }
            onClearAll={() =>
              setSelectedProducts([])
            }
            orderType={orderType}
            onChangeOrderType={
              setOrderType
            }
            orderInfo={orderInfo}
            onChangeOrderInfo={
              updateOrderInfo
            }
            onNext={handleNext}
          />
        );

      case 2:
        return (
          <StepOrderInfo
            orderInfo={orderInfo}
            onChangeOrderInfo={
              updateOrderInfo
            }
            onBack={handleBack}
            onNext={handleNext}
          />
        );

      case 3:
        return (
          <StepConfirm
            orderInfo={orderInfo}
            selectedProducts={
              selectedProducts
            }
            onEditStep={setCurrentStep}
            onBack={handleBack}
            onSubmit={handleNext}
          />
        );

      case 4:
        return (
          <StepComplete
            orderCode={orderInfo.orderCode}
            orderDate={orderInfo.orderDate}
            onCreateNew={
              handleCreateNewOrder
            }
            onViewOrders={() =>
              router.push(
                '/customer/dashboard/my-orders'
              )
            }
          />
        );

      default:
        return (
          <StepSelectProduct
            selectedProducts={
              selectedProducts
            }
            onSelectProduct={
              handleSelectProduct
            }
            onRemoveProduct={
              handleRemoveProduct
            }
            onChangeProduct={
              handleChangeProduct
            }
            onClearAll={() =>
              setSelectedProducts([])
            }
            orderType={orderType}
            onChangeOrderType={
              setOrderType
            }
            orderInfo={orderInfo}
            onChangeOrderInfo={
              updateOrderInfo
            }
            onNext={handleNext}
          />
        );
    }
  };

  /* =========================================================
   * RETURN
   * ======================================================= */

  return (
    <PageLayout title="Khách hàng | Tạo đơn hàng">
      <div className="min-h-full bg-[#F5F9FD]">
        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div
          className="border-b border-[#E6EDF5] bg-gradient-to-r from-white to-[#F1F8FF] px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="mt-1 flex size-8 items-center justify-center rounded-full text-[#203D66] transition-colors hover:bg-[#EAF3FC]"
            >
              <ArrowLeft2 size={20} />
            </button>

            <div>
              <h1 className="text-[28px] font-bold text-[#102A56]">
                Tạo đơn hàng
              </h1>

              <p className="mt-1 text-[13px] text-[#7389A3]">
                {currentStep === 1 &&
                  'Đặt hàng sản phẩm mới từ Viet Hung Auto.'}

                {currentStep === 2 &&
                  'Vui lòng nhập thông tin cho đơn hàng.'}

                {currentStep === 3 &&
                  'Vui lòng kiểm tra lại thông tin trước khi gửi đơn hàng.'}

                {currentStep === 4 &&
                  'Đặt hàng sản phẩm mới từ Viet Hung Auto.'}
              </p>
            </div>
          </div>

          {/* STEPPER */}

          {renderStepper()}
        </div>

        {/* CONTENT */}

        {renderContent()}

        <div className="h-6" />
      </div>
    </PageLayout>
  );
};

export default CreateOrder;