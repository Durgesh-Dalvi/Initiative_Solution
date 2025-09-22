import React, { useState, useEffect } from 'react'
import { Label, PrimaryButton, Stack, TextField } from '@fluentui/react'
import { Box, Drawer, IconButton, Tooltip, Typography, Tab, Tabs } from '@mui/material'
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import AssOrganizationUnitTab from './AssOrganizationUnitTab';
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import ShowHistoryDrawer from './ShowHistoryDrawer';

const OrgStructureDrawer = ({ open, onClose, BusinessGroupID, formValues: externalFormValues, setRefresh, mode, detailsViewPermission, AssOU_Permission }) => {
  // Added by Gauri for Role Access on 02 Sep 2025
  const {
    a: canAdd = false,
    e: canEdit = false,
    d: canDelete = false,
    v: canView = false,
  } = detailsViewPermission || {};

  const hasAssOU_TabPermission = AssOU_Permission?.a || AssOU_Permission?.e || AssOU_Permission?.d || AssOU_Permission?.v;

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

  // Added by Gauri for Role Access on 02 Sep 2025
  const canShowSave = (mode === "add" && canAdd) || (mode === "edit" && canEdit);

  useEffect(() => {
    if (mode === "edit" && externalFormValues) {
      setFormValues({
        ...externalFormValues,
        createdBy: employeeName,
        modifiedBy: employeeName,
      });
    } else {
      setFormValues(initialState);
    }
  }, [externalFormValues, mode]);

  const handleSave = async () => {
    const {
      BusinessGroupCode,
      BusinessGroupName,
      modifiedBy,
    } = formValues;

    console.log("Form Values:", formValues);

    // Trim values before validation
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
      if (mode === "edit" && BusinessGroupID) {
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

        // if (response.status === 200) {
        //   toast.success("Business Group Updated Successfully");
        //   setRefresh(prev => !prev);
        //   onClose();
        //   return;
        // }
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
      } else {
        url = `/api/OrganizationMasters/PostBusinessGroup`;
        response = await AxiosInstance1.post(url, null, {
          params: {
            BusinessGroupName: TrimmedBG_Name,
            BusinessGroupCode: TrimmedBG_Code,
            CreatedBy: employeeName,
          },
        });

        if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
          const resultMsg = response.data.data.ResultModel[0].result;

          if (resultMsg.toLowerCase().includes("inserted successfully")) {
            toast.success("Business Group Saved Successfully");   // success toast
            setRefresh(prev => !prev); // refresh list
            onClose();
          } else {
            toast.error(resultMsg);     // error toast
          }
        } else {
          toast.error("Failed to insert Business Group.");
        }
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Error while saving.");
    }
  };

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: "70vw", padding: 2, position: "relative" }}>
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Organization Structure Details</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          {/* Tabs Section */}
          <Tabs value={tabIndex} onChange={handleTabChange}>
            <Tab label="Details" sx={{ textTransform: "none" }} />
            {mode === "edit" && hasAssOU_TabPermission && 
              <Tab label="Associated Organization Unit" sx={{ textTransform: "none" }} 
            />}
            {mode === "edit" && <Tab label="History" sx={{ textTransform: "none" }} />}
          </Tabs>

          {/* Tab Content */}
          <div className="right-section-drawer-body">
            {tabIndex === 0 && 
              <>
                <Stack tokens={{ childrenGap: 10 }} horizontal horizontalAlign='end'>
                  {/* Added by Gauri for Role Access on 02 Sep 2025 */}
                  {canShowSave && (
                    <PrimaryButton onClick={handleSave}>Save</PrimaryButton>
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
                      <Label htmlFor="BusinessGroupCode" className='required'>Group Code</Label>
                      <TextField
                        id="BusinessGroupCode"
                        name="BusinessGroupCode"
                        placeholder="Enter Group Code"
                        value={formValues.BusinessGroupCode}
                        // onChange={handleInputChange}
                        onChange={(e) =>
                          setFormValues({ ...formValues, BusinessGroupCode: e.target.value.slice(0, 10) })
                        }
                        disabled={mode === "edit"}
                        styles={fieldStyle}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="BusinessGroupName" className='required'>Business Group</Label>
                      <TextField
                        id="BusinessGroupName"
                        name="BusinessGroupName"
                        placeholder="Enter Business Group"
                        value={formValues.BusinessGroupName}
                        // onChange={handleInputChange}
                        onChange={(e) =>
                          setFormValues({ ...formValues, BusinessGroupName: e.target.value.slice(0, 50) })
                        }
                        styles={fieldStyle}
                      />
                    </Stack.Item>
                  </Stack>
                </Stack>
              </>
            }
            {/* Added by Gauri for Role Access on 02 Sep 2025 */}
            {mode === "edit" && tabIndex === 1 && hasAssOU_TabPermission &&
              <AssOrganizationUnitTab
                BusinessGroupID={BusinessGroupID}
                setRefresh={setRefresh}
                AssOU_Permission={AssOU_Permission}   // Added by Gauri for Role Access on 02 Sep 2025
              />
            }
            {/* {mode === "edit" && tabIndex === 2 &&
              <ShowHistoryDrawer BusinessGroupID={BusinessGroupID} />
            } */}
            {mode === "edit" && ((hasAssOU_TabPermission && tabIndex === 2) || (!hasAssOU_TabPermission && tabIndex === 1)) &&
              <ShowHistoryDrawer BusinessGroupID={BusinessGroupID} />
            }

          </div>
        </Box>
      </Drawer>
    </>
  );
}

export default OrgStructureDrawer