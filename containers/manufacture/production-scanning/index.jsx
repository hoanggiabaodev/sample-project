import React, { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import StageSelection from "./components/StageSelection";
import ScanOrder from "./components/ScanOrder";

const finishedStages = [
  { id: 1, name: "Dập nắp lỗ lớn" },
  { id: 2, name: "In nắp lỗ nhỏ" },
  { id: 3, name: "Đóng gói thành phẩm" },
  { id: 4, name: "Xả tôn, xả lưới, xả giấy" },
  { id: 5, name: "dán ron lỗ lớn" },
  { id: 6, name: "Dập nắp lỗ nhỏ" },
  { id: 7, name: "DẬP DÁN" },
];

const semiFinishedStages = [
  { id: 101, name: "Cắt bán thành phẩm" },
  { id: 102, name: "Gia công bán thành phẩm" },
  { id: 103, name: "Kiểm tra bán thành phẩm" },
];

const COOKIE_KEY = "production_scanning";

const ProductionScanning = () => {
  const [screen, setScreen] = useState("select-stage");
  const [activeTab, setActiveTab] = useState("finished");
  const [selectedStageId, setSelectedStageId] = useState(1);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [orderCode, setOrderCode] = useState("");

  useEffect(() => {
    const saved = Cookies.get(COOKIE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.screen === "scan-order") {
          setActiveTab(data.activeTab || "finished");
          setSelectedStageId(data.selectedStageId || 1);
          setScreen("scan-order");
        }
      } catch { }
    }
  }, []);

  const stages = useMemo(() => {
    return activeTab === "finished" ? finishedStages : semiFinishedStages;
  }, [activeTab]);

  const selectedStage = stages.find((item) => item.id === selectedStageId);

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
    const nextStages = tab === "finished" ? finishedStages : semiFinishedStages;
    setSelectedStageId(nextStages?.[0]?.id ?? null);
  };

  const handleContinue = () => {
    if (!selectedStageId) return;
    Cookies.set(
      COOKIE_KEY,
      JSON.stringify({ screen: "scan-order", activeTab, selectedStageId }),
      { expires: 7 }
    );
    setScreen("scan-order");
  };

  const handleBack = () => {
    Cookies.remove(COOKIE_KEY);
    setScreen("select-stage");
  };

  if (screen === "scan-order") {
    return (
      <ScanOrder
        selectedStage={selectedStage}
        selectedEmployeeId={selectedEmployeeId}
        orderCode={orderCode}
        onChangeOrderCode={setOrderCode}
        onSelectEmployee={setSelectedEmployeeId}
        onBack={handleBack}
        onChangeStage={handleBack}
      />
    );
  }

  return (
    <StageSelection
      activeTab={activeTab}
      stages={stages}
      selectedStageId={selectedStageId}
      onChangeTab={handleChangeTab}
      onSelectStage={setSelectedStageId}
      onContinue={handleContinue}
    />
  );
};

export default ProductionScanning;