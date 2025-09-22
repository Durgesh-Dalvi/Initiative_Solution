import React, { useState, useEffect } from "react";
import InitiativeCostTable from "./InitiativeCostTable";
// Added references by Gauri
import "../../../../style_custom.css";
import IniCressHistoryDrawer from "./IniCressHistoryDrawer";
import { Pivot, PivotItem, PrimaryButton } from "@fluentui/react";
import InitiativeRiskTable from "./InitiativeRiskTable";
import InitiativeEffortTable from "./InitiativeEffortTable";
import InitiativeScopeTable from "./InitiativeScopeTable";
import InitiativeScheduleTable from "./InitiativeScheduleTable";
import GetInitiativeCressRanges from "app/hooks/InitiativeCressRanges/GetInitiativeCressRanges";
import { toast } from "react-toastify";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
// End of Added references by Gauri

// Added by Gauri for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const InitiativeCressRanges = () => {
  const [refresh, setRefresh] = useState(false);
  const [selectedKey, setSelectedKey] = useState("CostTab");
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  // Added by Gauri for Role Access on 02 Sep 2025
  const tagId = tagMappings["Initiative SQERT Ranges"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const squertRangeIds = {
    CostTab: 1,
    RiskTab: 2,
    EffortTab: 3,
    ScheduleTab: 4,
    ScopeTab: 5,
  };
  const { IniCressData: cressData } = GetInitiativeCressRanges(squertRangeIds[selectedKey], refresh);

  // State to hold local data for each tab
  const [localData, setLocalData] = useState({
    CostTab: [],
    RiskTab: [],
    EffortTab: [],
    ScheduleTab: [],
    ScopeTab: [],
  });

  // Update local data when cressData changes
  useEffect(() => {
    if (cressData && cressData.length > 0) {
      setLocalData(prev => ({
        ...prev,
        [selectedKey]: [...cressData]
      }));
    }
  }, [cressData, selectedKey]);

  const handleValueChange = (index, field, value) => {
    setLocalData(prev => ({
      ...prev,
      [selectedKey]: prev[selectedKey].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleHistoryDrawerClose = () => {
    setHistoryDrawerOpen(false);
  };

  const handlePivotChange = (item) => {
    setSelectedKey(item.props.itemKey);
  };

  const handleSave = async () => {
    const squertRangeID = squertRangeIds[selectedKey];
    const currentTabData = localData[selectedKey];
    const userdata = JSON.parse(sessionStorage.getItem("user"));

    if (!currentTabData || currentTabData.length === 0) {
      toast.error("No data available to save.");
      return;
    }

    // Assuming we're saving the first item in the array
    // If you have multiple items, you may need to loop through them
    const values = currentTabData[0];

    // Validation: Check for blank fields
    const requiredFields = [
      { key: "lower_Low", label: "Lower Range(Low)" },
      { key: "lower_High", label: "Lower Range(High)" },
      { key: "middle_Low", label: "Middle Range(Low)" },
      { key: "middle_High", label: "Middle Range(High)" },
      { key: "upper_Low", label: "Upper Range(Low)" },
      { key: "upper_High", label: "Upper Range(High)" },
    ];

    for (let field of requiredFields) {
      const value = values[field.key];

      // Blank check
      if (value === null || value === undefined || value === "") {
        toast.error(`Please enter value for ${field.label}`);
        return;
      }

      // Positive number check
      if (isNaN(value) || Number(value) < 0) {
        toast.error(`Please enter only Positive Numeric value for ${field.label}`);
        return;
      }
    }

    try {
      const response = await AxiosInstance1.put(
        "/api/InitiativeMaster/PutCRESSRange",
        null,
        {
          params: {
            SQUERTRangeID: squertRangeID,
            LowerLow: Number(values.lower_Low),
            LowerHigh: Number(values.lower_High),
            MiddleLow: Number(values.middle_Low),
            MiddleHigh: Number(values.middle_High),
            UpperLow: Number(values.upper_Low),
            UpperHigh: Number(values.upper_High),
            UserName: userdata?.employeeName || "",
          },
        }
      );

      // if (response.status === 200) {
      //   toast.success(`${selectedKey.replace('Tab', '')} Range Updated Successfully!`);
      //   setRefresh(prev => !prev);
      // }
      if (response.status === 200) {
        const apiMessage = response.data?.data?.Result?.[0]?.result;
        // if (apiMessage) {
        //   toast.error(apiMessage);  
        // } else {
        //   toast.success(`${selectedKey.replace('Tab', '')} Range Updated Successfully!`);
        //   setRefresh(prev => !prev);
        // }
        if (apiMessage) {
          if (apiMessage.toLowerCase().includes("updated successfully")) {
            toast.success(`${selectedKey.replace('Tab', '')} Range Updated Successfully`);
            setRefresh(prev => !prev);
          } else {
            toast.error(apiMessage); // error toast
          }
        } 
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error(`Failed to update ${selectedKey.replace('Tab', '')} Range.`);
    }
  };

  return (
    <div className="p-3">
      {/* Added by Gauri for Role Access on 02 Sep 2025 */}
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="container mt-2">
            <div className="d-flex justify-content-end align-items-end gap-2">
              {/* <div className="title_name"> Initiative Stage </div> */}
              {canEdit && (
                <PrimaryButton onClick={handleSave}>Save</PrimaryButton>
              )}
              <PrimaryButton onClick={() => { setHistoryDrawerOpen(true); }}>
                Show History
              </PrimaryButton>
            </div>

            {historyDrawerOpen &&
              <IniCressHistoryDrawer
                refID={localData[selectedKey] || []}
                open={historyDrawerOpen}
                onClose={handleHistoryDrawerClose}
              />
            }

            <Pivot onLinkClick={handlePivotChange} selectedKey={selectedKey}>
              <PivotItem headerText="Cost" itemKey="CostTab">
                <InitiativeCostTable
                  // InitiativeCost={selectedKey === "CostTab" ? cressData : [] }
                  // onValueChange={(field, value) => handleTabChange("CostTab", field, value)}
                  InitiativeCost={localData[selectedKey] || []}
                  onValueChange={handleValueChange}
                />
              </PivotItem>
              <PivotItem headerText="Risk" itemKey="RiskTab">
                <InitiativeRiskTable
                  // InitiativeRisk={selectedKey === "RiskTab" ? cressData : []} 
                  InitiativeRisk={localData[selectedKey] || []}
                  onValueChange={handleValueChange}
                />
              </PivotItem>
              <PivotItem headerText="Effort" itemKey="EffortTab">
                <InitiativeEffortTable
                  // InitiativeEffort={selectedKey === "EffortTab" ? cressData : []} 
                  InitiativeEffort={localData[selectedKey] || []}
                  onValueChange={handleValueChange}
                />
              </PivotItem>
              <PivotItem headerText="Schedule" itemKey="ScheduleTab">
                <InitiativeScheduleTable
                  // InitiativeSchedule={selectedKey === "ScheduleTab" ? cressData : []} 
                  InitiativeSchedule={localData[selectedKey] || []}
                  onValueChange={handleValueChange}
                />
              </PivotItem>
              <PivotItem headerText="Scope" itemKey="ScopeTab">
                <InitiativeScopeTable
                  // InitiativeScope={selectedKey === "ScopeTab" ? cressData : []} 
                  InitiativeScope={localData[selectedKey] || []}
                  onValueChange={handleValueChange}
                />
              </PivotItem>
            </Pivot>
          </div>
        </>
      )}
    </div>
  );
};

export default InitiativeCressRanges;
