import React, { useState, useEffect } from 'react'
import { Label, PrimaryButton, Stack, TextField } from '@fluentui/react'
import { Box, Drawer, IconButton, Tooltip, Typography, Tab, Tabs } from '@mui/material'
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import OrganizationUnitsTab from './OrganizationUnitsTab';
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import BG_ManagersTab from './BG_ManagersTab';
import MiddleLevelResTab from './MiddleLevelResTab';

const BusinessGroupDrawer = ({ open, onClose, BusinessGroupID, formValues: externalFormValues, setRefresh, canEdit, AssOU_Permission, ManagerTabPermission, MidLevelResPermission }) => {
  
  // Added by Gauri for Role Access on 02 Sep 2025
  const hasAssOU_TabPermission = AssOU_Permission?.a || AssOU_Permission?.e || AssOU_Permission?.d || AssOU_Permission?.v;
  const hasManagerTabPermission = ManagerTabPermission?.a || ManagerTabPermission?.e || ManagerTabPermission?.d || ManagerTabPermission?.v;
  const hasMiddleLevelResTabPermission = MidLevelResPermission?.a || MidLevelResPermission?.e || MidLevelResPermission?.d || MidLevelResPermission?.v;

  console.log("BusinessGroup ID:", BusinessGroupID);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.userName;

  const initialState = {
    BusinessGroupCode: "",
    BusinessGroupName: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [tabIndex, setTabIndex] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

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
        ...externalFormValues,
        createdBy: employeeName,
        modifiedBy: employeeName,
      });
    } else {
      setFormValues(initialState);
    }
  }, [externalFormValues]);

  const handleBusinessGroupSave = async () => {
    const {
      BusinessGroupCode,
      BusinessGroupName,
      modifiedBy,
    } = formValues;

    const TrimmedBG_Code = BusinessGroupCode?.trim() || "";
    const TrimmedBG_Name = BusinessGroupName?.trim() || "";

    if (!TrimmedBG_Code) {
      toast.error("Business Group Code should not be left blank.");
      return;
    }
    if (!TrimmedBG_Name) {
      toast.error("Business Group Name should not be left blank.");
      return;
    }

    let url = "";
    try {
      let response;
      if (BusinessGroupID) {
        // PUT API
        url = `/api/OrganizationMasters/UpdateBusinessGroup`;
        response = await AxiosInstance1.put(url, null, {
          params: {
            BusinessGroupID: BusinessGroupID,
            BusinessGroupName: TrimmedBG_Name,
            BusinessGroupCode: TrimmedBG_Code,
            ModifiedBy: modifiedBy,
          },
        });
        
        if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
          const resultMsg = response.data.data.ResultModel[0].result;

          if (resultMsg.toLowerCase().includes("updated successfully")) {
            toast.success("Business Group Updated Successfully");   // success toast
            setRefresh(prev => !prev); // refresh list
            onClose();
          } else {
            toast.error(resultMsg);     // error toast
          }
        } else {
          toast.error("Failed to insert Business Group.");
        }
      } 
      // toast.error("Failed to save.");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Error while saving.");
    }
  };

  // Build tabs dynamically
  const availableTabs = [
    { label: "Details", component: "details" },
    hasAssOU_TabPermission && { label: "Organization Units", component: "ou" },
    hasManagerTabPermission && { label: "Business Group Managers", component: "managers" },
    hasMiddleLevelResTabPermission && { label: "Middle Level Resources", component: "midlevel" },
  ].filter(Boolean);  // remove false ones

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: "70vw", padding: 2, position: "relative" }}>
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Business Group Details</Typography>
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

          {/* Tab Content */}
          <div className="right-section-drawer-body">
            {availableTabs[tabIndex]?.component === "details" && (
              <>
                <Stack
                  tokens={{ childrenGap: 10 }}
                  horizontal
                  horizontalAlign="end"
                >
                  {/* Added by Gauri for Role Access on 02 Sep 2025 */}
                  {canEdit && (
                    <PrimaryButton onClick={handleBusinessGroupSave}>
                      Save
                    </PrimaryButton>
                  )}
                </Stack>
                <div className="col-sm-12 text-end form-group">
                  <label className="form-label IM_label">
                    (<span style={{ color: "red" }}>*</span> Mandatory)
                  </label>
                </div>

                <Stack tokens={{ childrenGap: 15 }}>
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="BusinessGroupName" className="required">
                        Business Group Name
                      </Label>
                      <TextField
                        id="BusinessGroupName"
                        name="BusinessGroupName"
                        placeholder="Enter Business Group Name"
                        value={formValues.BusinessGroupName}
                        onChange={(e) =>
                          setFormValues({
                            ...formValues,
                            BusinessGroupName: e.target.value,
                          })
                        }
                        maxLength={50}
                        styles={fieldStyle}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="BusinessGroupCode" className="required">
                        Business Group Code
                      </Label>
                      <TextField
                        id="BusinessGroupCode"
                        name="BusinessGroupCode"
                        placeholder="Enter Business Group Code"
                        value={formValues.BusinessGroupCode}
                        onChange={(e) =>
                          setFormValues({
                            ...formValues,
                            BusinessGroupCode: e.target.value,
                          })
                        }
                        disabled={true}
                        maxLength={10}
                        styles={fieldStyle}
                      />
                    </Stack.Item>
                  </Stack>
                </Stack>
              </>
            )}

            {availableTabs[tabIndex]?.component === "ou" && (
              <OrganizationUnitsTab
                BusinessGroupID={BusinessGroupID}
                formValues={formValues}
                setRefresh={setRefresh}
              />
            )}

            {availableTabs[tabIndex]?.component === "managers" && (
              <BG_ManagersTab
                BusinessGroupID={BusinessGroupID}
                formValues={formValues}
                setRefresh={setRefresh}
                ManagerTabPermission={ManagerTabPermission}
              />
            )}

            {availableTabs[tabIndex]?.component === "midlevel" && (
              <MiddleLevelResTab
                BusinessGroupID={BusinessGroupID}
                formValues={formValues}
                setRefresh={setRefresh}
                MidLevelResPermission={MidLevelResPermission}
              />
            )}
          </div>
        </Box>
      </Drawer>
    </>
  );
}

export default BusinessGroupDrawer