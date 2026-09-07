import React, { useEffect, useMemo, useRef, useState } from "react";
import Cookies from "js-cookie";
import StageSelection from "./components/StageSelection";
import ScanOrder from "./components/ScanOrder";
import { useGetListStaffs } from "@/managers/api/productions-order/comment/useGetListStaffs";
import { useGetStages } from "./hooks/useGetStages";

const COOKIE_KEY = "production_scanning";

const ProductionScanning = () => {
  const [screen, setScreen] = useState("select-stage");
  const [activeTab, setActiveTab] = useState("finished");
  const [selectedStageId, setSelectedStageId] = useState(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [orderCode, setOrderCode] = useState("");
  const isRestoringFromCookieRef = useRef(false);
  const previousActiveTabRef = useRef(activeTab);

  const { data: finishedStagesData, isLoading: isFinishedLoading } = useGetStages(0);
  const { data: semiFinishedStagesData, isLoading: isSemiFinishedLoading } = useGetStages(1);
  const { data: employees } = useGetListStaffs({ enabled: screen === "scan-order" });

  useEffect(() => {
    const saved = Cookies.get(COOKIE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.screen === "scan-order") {
          isRestoringFromCookieRef.current = true;
          setActiveTab(data.activeTab || "finished");
          setSelectedStageId(data.selectedStageId ?? null);
          setScreen("scan-order");
        }
      } catch { }
    }
  }, []);

  const stages = useMemo(() => {
    if (activeTab === "finished") {
      return finishedStagesData && finishedStagesData.length > 0
        ? finishedStagesData
        : [];
    } else {
      return semiFinishedStagesData && semiFinishedStagesData.length > 0
        ? semiFinishedStagesData
        : [];
    }
  }, [activeTab, finishedStagesData, semiFinishedStagesData]);

  useEffect(() => {
    if (!stages || stages.length === 0) return;

    const firstStageId = stages[0].id;
    const hasSelectedStage =
      selectedStageId !== null &&
      stages.some((item) => String(item.id) === String(selectedStageId));
    const activeTabChanged = previousActiveTabRef.current !== activeTab;

    if (isRestoringFromCookieRef.current) {
      if (!hasSelectedStage) {
        setSelectedStageId(firstStageId);
      }

      isRestoringFromCookieRef.current = false;
    } else if (activeTabChanged || !hasSelectedStage) {
      setSelectedStageId(firstStageId);
    }

    previousActiveTabRef.current = activeTab;
  }, [activeTab, stages, selectedStageId]);

  const selectedStageRaw = stages.find((item) => String(item.id) === String(selectedStageId));
  const selectedStage = selectedStageRaw
    ? { ...selectedStageRaw, is_product: activeTab === "finished" ? 0 : 1 }
    : null;

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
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

  const isLoadingStages = activeTab === "finished" ? isFinishedLoading : isSemiFinishedLoading;

  if (screen === "scan-order") {
    return (
      <ScanOrder
        selectedStage={selectedStage}
        selectedEmployeeId={selectedEmployeeId}
        employees={employees}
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
      isLoading={isLoadingStages}
      onChangeTab={handleChangeTab}
      onSelectStage={setSelectedStageId}
      onContinue={handleContinue}
    />
  );
};

export default ProductionScanning;