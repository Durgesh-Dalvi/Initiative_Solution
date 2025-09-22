import React, { useState, useEffect } from 'react'
import { Dropdown, Label, Pivot, PivotItem, PrimaryButton, Stack, TextField } from '@fluentui/react'
import { Box, Drawer, IconButton, Tooltip, Typography, Tabs, Tab } from '@mui/material'
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import DeliveryTeamsTab from './DeliveryTeamsTab';
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import DU_ManagersTab from './DU_ManagersTab';
import MiddleLevelResTab from './MiddleLevelResTab';
import ShowHistoryDrawer from './ShowHistoryDrawer';
import GetResourcePoolRoleGraph from 'app/hooks/DeliveryUnit/GetResourcePoolRoleGraph';
import InitiativeCharts from './InitiativeCharts';

const DeliveryUnitDrawer = ({ open, onClose, DU_ID, formValues: externalFormValues, selectedDelUnitData, setRefresh, canEdit, AssDT_Permission, ManagerTabPermission, MidLevelResPermission }) => {
  // Added by Gauri for Role Access on 05 Sep 2025
  const hasAssDT_TabPermission = AssDT_Permission?.a || AssDT_Permission?.e || AssDT_Permission?.d || AssDT_Permission?.v;
  console.log("DeliveryUnitDrawer - AssDT_Permission:", AssDT_Permission);
  // const hasAssDT_TabPermission = canAdd || canEdit || canDelete || canView;
  const hasManagerTabPermission = ManagerTabPermission?.a || ManagerTabPermission?.e || ManagerTabPermission?.d || ManagerTabPermission?.v;
  const hasMiddleLevelResTabPermission = MidLevelResPermission?.a || MidLevelResPermission?.e || MidLevelResPermission?.d || MidLevelResPermission?.v;

  const [tabIndex, setTabIndex] = useState(0);

  const { RoleData, loading: roleLoading } = GetResourcePoolRoleGraph({
    ResourcePoolId: DU_ID
  });

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.userName;

  const initialState = {
    ResourcePoolID: "",
    ResourcePoolCode: "",
    ResourcePoolName: ""
  };

  const [formValues, setFormValues] = useState(initialState);

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };

  useEffect(() => {
    if (externalFormValues) {
      setFormValues({
        // ...prev,
        // resourcePoolID: selectedDelUnitData.resourcePoolID,
        // resourcePoolCode: selectedDelUnitData.resourcePoolCode,
        // resourcePoolName: selectedDelUnitData.resourcePoolName
        ...externalFormValues,
        createdBy: employeeName,
        modifiedBy: employeeName,
      })
    } else {
      setFormValues(initialState);
    }
  }, [externalFormValues]);


  const handleDeliveryUnitSave = async () => {
    const {
      ResourcePoolCode,
      ResourcePoolName,
      modifiedBy,
    } = formValues;

    const TrimmedDU_Code = ResourcePoolCode?.trim() || "";
    const TrimmedDU_Name = ResourcePoolName?.trim() || "";

    if (!TrimmedDU_Code) {
      toast.error("Delivery Unit Code should not be left blank.");
      return;
    }

    if (!TrimmedDU_Name) {
      toast.error("Delivery Unit Name should not be left blank.");
      return;
    }

    try {
      let response;
      response = await AxiosInstance1.put(
        `/api/OrganizationMasters/UpdateDeliveryUnit?ResourcePoolID=${DU_ID}&ResourcePoolCode=${TrimmedDU_Code}&ResourcePoolName=${TrimmedDU_Name}&ModifiedBy=${modifiedBy}`,
      );

      if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
        const resultMsg = response.data.data.ResultModel[0].result;

        if (resultMsg === "Updated") {
          toast.success("Delivery Unit Updated Successfully");   // success toast
          setRefresh(prev => !prev); // refresh list
          onClose();
        } else {
          toast.error(resultMsg);     // error toast
        }
      } else {
        toast.error("Failed to insert Delivery Unit.");
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Error while saving Delivery Unit.");
    }
  };

  // Build tabs dynamically
  const availableTabs = [
    { label: "Details", component: "details" },
    hasAssDT_TabPermission && { label: "Delivery Teams", component: "deliveryTeams" },
    hasManagerTabPermission && { label: "Delivery Unit Managers", component: "managers" },
    hasMiddleLevelResTabPermission && { label: "Middle Level Resources", component: "midlevel" },
    { label: "History", component: "history" },  // always visible
  ].filter(Boolean); // remove falsy entries

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: "70vw", padding: 2, position: "relative" }}>
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Delivery Unit Details</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          <Tabs value={tabIndex} onChange={handleTabChange}>
            {availableTabs.map((tab, index) => (
              <Tab key={index} label={tab.label} sx={{ textTransform: "none" }} />
            ))}
          </Tabs>

          <div className="right-section-drawer-body">
            {availableTabs[tabIndex]?.component === "details" && (
              <>
                <Stack tokens={{ childrenGap: 10 }} horizontal horizontalAlign='end'>
                  {/* Added by Gauri for Role Access on 02 Sep 2025 */}
                  {canEdit && (
                    <PrimaryButton onClick={handleDeliveryUnitSave}>Save</PrimaryButton>
                  )}
                </Stack>
                <div className="col-sm-12 text-end form-group">
                  <label className="form-label IM_label">
                    (<span style={{ color: "red" }}>*</span> Mandatory)
                  </label>
                </div>

                <Stack tokens={{ childrenGap: 15 }}>
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item styles={stackItemStyle}>
                      <Label htmlFor="ResourcePoolCode" className="required">Delivery Unit Code</Label>
                      <TextField
                        id="ResourcePoolCode"
                        name="ResourcePoolCode"
                        placeholder="Enter Delivery Unit Code"
                        value={formValues.ResourcePoolCode}
                        disabled={!!DU_ID} // disable if editing existing DU
                        
                        onChange={(e) => setFormValues({ ...formValues, ResourcePoolCode: e.target.value.slice(0, 10) })}
                      />
                    </Stack.Item>
                    <Stack.Item styles={stackItemStyle}>
                      <Label htmlFor="ResourcePoolName" className="required">Delivery Unit Name</Label>
                      <TextField
                        id="ResourcePoolName"
                        name="ResourcePoolName"
                        placeholder="Enter Delivery Unit Name"
                        value={formValues.ResourcePoolName}
                        onChange={(e) => setFormValues({ ...formValues, ResourcePoolName: e.target.value.slice(0, 50) })}
                      />
                    </Stack.Item>
                  </Stack>
                </Stack>
              </>
            )}

            {availableTabs[tabIndex]?.component === "deliveryTeams" && (
              <DeliveryTeamsTab
                DU_ID={DU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
                AssDT_Permission={AssDT_Permission}  // Added by Gauri for Role Access on 05 Sep 2025 
              />
            )}

            {availableTabs[tabIndex]?.component === "managers" && (
              <DU_ManagersTab
                DU_ID={DU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
                ManagerTabPermission={ManagerTabPermission}   // Added by Gauri for Role Access on 05 Sep 2025
              />
            )}

            {availableTabs[tabIndex]?.component === "midlevel" && (
              <MiddleLevelResTab
                DU_ID={DU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
                MidLevelResPermission={MidLevelResPermission}   // Added by Gauri for Role Access on 05 Sep 2025
              />
            )}

            {availableTabs[tabIndex]?.component === "history" && (
              <ShowHistoryDrawer
                DU_ID={DU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
              />
            )}
          </div>

          <InitiativeCharts
            RoleData={RoleData}
          />
        </Box>
      </Drawer>
    </>
  );
}

export default DeliveryUnitDrawer