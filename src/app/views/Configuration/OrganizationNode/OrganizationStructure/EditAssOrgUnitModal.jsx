import React, { useState, useEffect } from "react";
import { TextField, Stack, PrimaryButton, Label, Dropdown } from "@fluentui/react";
import { toast } from "react-toastify";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { Box } from "@mui/material";

const EditAssOrgUnitModal = ({
  orgUnitData,
  BusinessGroupID,
  editMode,
  onClose,
  setRefresh,
  modeType,
  AssOU_Permission,
}) => {
  console.log("EditAssOrgUnitModal orgUnitData:", orgUnitData);
  const userdata = JSON.parse(sessionStorage.getItem("user"));

  // Added by Gauri for Role Access on 02 Sep 2025
  const { a: canOUAdd, e: canOUEdit, d: canOUDelete, v: canOUView } = AssOU_Permission;
  const hasAssOU_TabPermission = canOUAdd || canOUEdit || canOUDelete || canOUView;

  // Added by Gauri for Role Access on 02 Sep 2025
  const canShowSave = (!editMode && canOUAdd) || (editMode && canOUEdit);

  const initialState = {
    locationID: null,
    locationCode: "",
    location: "",
    createdBy: userdata?.employeeName,
    modifiedBy: userdata?.employeeName,
    selectedUnit: null
  };

  const [formValues, setFormValues] = useState(initialState);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);

  useEffect(() => {
    if (editMode && orgUnitData) {
    // if (modeType === "edit" && orgUnitData) {
      setFormValues({
        locationID: orgUnitData.locationID,
        locationCode: orgUnitData.organizationUnitCode || "",
        location: orgUnitData.organizationUnit || "",
        createdBy: userdata?.employeeName,
        modifiedBy: userdata?.employeeName,
        selectedUnit: null,
      });
    } else {
      setFormValues(initialState);
    }
  }, [editMode, orgUnitData, modeType]);

  const handleOrgUnitSave = async () => {
    const {
      locationID,
      location, // Organization Unit Name
      locationCode,
      createdBy,
      modifiedBy,
      selectedUnit,
    } = formValues;

    // Trim values before validation
    const trimmedLocation = location?.trim() || "";
    const trimmedCode = locationCode?.trim() || "";

    // Validation
    if (modeType === "addExisting") {
      if (!selectedUnit) {
        toast.error("Please select an Organization Unit.");
        return;
      }
    } else if (editMode) {
      if (!trimmedCode) {
        toast.error("Unit Code should not be left blank.");
        return;
      }
      if (!trimmedLocation) {
        toast.error("Unit Name should not be left blank.");
        return;
      }
    } else {
      // default = Add New
      if (!trimmedCode) {
        toast.error("Unit Code should not be left blank.");
        return;
      }
      if (!trimmedLocation) {
        toast.error("Unit Name should not be left blank.");
        return;
      }
    }

    let url = "";
    try {
      let response;
      if (editMode && locationID) {
        // PUT API - JSON body
        url = `/api/OrganizationMasters/UpdateOrganizationUnit`;
        response = await AxiosInstance1.put(url, {
          locationID: locationID,
          LocationCode: trimmedCode,
          location: trimmedLocation,
          modifiedBy: modifiedBy || createdBy,
        });

        if (response.status === 200) {
          const result = response?.data?.data?.ResultModel?.[0]?.result || "";

          if (result.toLowerCase() === "updated") {
            toast.success("Organization Unit Updated Successfully");
            setRefresh((prev) => !prev);
            onClose();
            return;
          } else {
            toast.error(result); // API will send message like "Organization Unit already exists."
            return;
          }
        }
      } else if (modeType === "addExisting") {

        // Fetch ALL OU master list (without BusinessGroupID) to get LocationName & LocationCode
        const allResponse = await AxiosInstance1.get(
          `/api/OrganizationMasters/GetOrganizationUnit`,
          {
            params: {
              pageNo: 1,
              pageSize: 9999
            }
          }
        );

        const allOrgUnits = allResponse.data.data; // global OU master list

        const selectedOrg = allOrgUnits.find(
          (unit) => unit.locationID === Number(selectedUnit)
        );

        // POST API for existing (different params)
        const url = `/api/OrganizationMasters/PostOrganizationUnit`;
        response = await AxiosInstance1.post(url, null, {
          params: {
            BusinessGroupID: BusinessGroupID,
            // LocationID: selectedUnit,  
            LocationName: selectedOrg.organizationUnit,
            LocationCode: selectedOrg.organizationUnitCode,
            UniqueID: selectedUnit,
            UserName: createdBy,
            CreatedBy: createdBy,
          },
        });

        // if (response.status === 200) {
        //   toast.success("Organization Unit Saved Successfully");
        //   setRefresh(prev => !prev);
        //   onClose();
        //   return;
        // }
        if (response.status === 200) {
          const result =
            response?.data?.message?.ResultModel?.[0]?.result || "";

          if (result.toLowerCase() === "inserted") {
            toast.success("Organization Unit Saved Successfully");
            setRefresh((prev) => !prev);
            onClose();
            return;
          } else {
            toast.error(result); // API will send message like "Organization Unit already exists."
            return;
          }
        }
      } else {
        // POST API - query params
        url = `/api/OrganizationMasters/PostOrganizationUnit`;
        response = await AxiosInstance1.post(url, null, {
          params: {
            BusinessGroupID: BusinessGroupID,
            LocationName: trimmedLocation,
            UserName: createdBy,
            LocationCode: trimmedCode,
            UniqueID: null,
            // UniqueID: BusinessGroupID,
            CreatedBy: createdBy,
          },
        });

        // if (response.status === 200) {
        //   toast.success("Organization Unit Saved Successfully");
        //   setRefresh(prev => !prev);
        //   onClose();
        //   return;
        // }
        if (response.status === 200) {
          const result =
            response?.data?.message?.ResultModel?.[0]?.result || "";

          if (result.toLowerCase() === "inserted") {
            toast.success("Organization Unit Saved Successfully");
            setRefresh((prev) => !prev);
            onClose();
            return;
          } else {
            toast.error(result); // API will send message like "Organization Unit already exists."
            return;
          }
        }
      } 

      toast.error("Failed to save.");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Error while saving Organization Unit.");
    }
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const params = {
        pIdeaID: 0,
        userID: employeeId,
        FieldName: "add_existing_ou",
        // UniqueID: BusinessGroupID      
        UniqueID: 0      
      };

      const url = `/api/InitiativeDetail/GetDropDownDetails`;
      const OrgUnitResponse = await AxiosInstance1.get(url, { params });

      const OrgUnitData = OrgUnitResponse.data;
      setOrganizationUnitOptions([
        { key: "", text: "Select Organization Unit" }, // default option
        ...OrgUnitData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      ]);
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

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

  return (
    <div className="contingency-plan-form">
      <Box display="flex" justifyContent="flex-end" gap={1}>
        {/* Added by Gauri for Role Access on 29 Apr 2025 */}
        {canShowSave && (
          <PrimaryButton text="Save"
            onClick={handleOrgUnitSave}
          />
        )}
        <PrimaryButton text="Cancel"
          onClick={onClose} 
        />
      </Box>

      <div className="col-sm-12 text-end form-group">
        <label className="form-label IM_label">
          (<span style={{ color: "red" }}>*</span> Mandatory)
        </label>
      </div>

      <form className="mb-3">
        {modeType === "addExisting" && !editMode ? (
          <>
            <Stack tokens={{ childrenGap: 15 }}>
              <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                <Stack.Item grow styles={stackItemStyle}>
                  <Label htmlFor="OrganizationUnit" className='required'>Organization Unit</Label>
                  <Dropdown
                    id="OrganizationUnit"
                    placeholder="Select Organization Unit"
                    options={organizationUnitOptions}
                    selectedKey={formValues.selectedUnit}
                    onChange={(e, option) => setFormValues(prev => ({ ...prev, selectedUnit: option.key }))}
                    styles={fieldStyle}
                  />
                </Stack.Item>
              </Stack>
            </Stack>
          </>
        ) : (
          <Stack tokens={{ childrenGap: 15 }}>
            <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
              <Stack.Item grow styles={stackItemStyle}>
                <Label htmlFor="UnitCode" className='required'>Unit Code</Label>
                <TextField
                  id="locationCode"
                  name="locationCode"
                  placeholder="Enter Unit Code"
                  value={formValues.locationCode}
                  // onChange={handleInputChange}
                    onChange={(e) =>
                      setFormValues({ ...formValues, locationCode: e.target.value.slice(0, 10) })
                    }
                  disabled={editMode}
                  styles={fieldStyle}
                />
              </Stack.Item>
              <Stack.Item grow styles={stackItemStyle}>
                <Label htmlFor="UnitName" className='required'>Unit Name</Label>
                <TextField
                  id="location"
                  name="location"
                  placeholder="Enter Unit Name"
                  value={formValues.location}
                  // onChange={handleInputChange}
                    onChange={(e) =>
                      setFormValues({ ...formValues, location: e.target.value.slice(0, 50) })
                    }
                  styles={fieldStyle}
                />
              </Stack.Item>
            </Stack>
          </Stack>
        )}
      </form>
    </div>
  );
};

export default EditAssOrgUnitModal;
