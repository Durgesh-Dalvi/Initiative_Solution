import React, { useState, useEffect } from "react";
import { TextField, Stack, PrimaryButton, Label, Dropdown } from "@fluentui/react";
import { toast } from "react-toastify";
import { format } from "date-fns";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { Box } from "@mui/material";

const EditBG_ManagersTabModal = ({
  BusinessGroupID,
  BGManagersData,
  editMode,
  onClose,
  setRefresh,
  canAdd,
  canEdit
}) => {
  console.log("EditBG_ManagersTabModal BGManagersData:", BGManagersData);
  const userdata = JSON.parse(sessionStorage.getItem("user"));

  // Added by Gauri for Role Access on 02 Sep 2025
  const canShowSave = (!editMode && canAdd) || (editMode && canEdit);

  const initialState = {
    managerID: null,
    uniqueID: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [managerOptions, setManagerOptions] = useState([]);

  useEffect(() => {
    if (editMode && BGManagersData) {
      setFormValues({
        // managerID: BGManagersData.managerID,
        managerID: BGManagersData.managerID ? Number(BGManagersData.managerID) : null,
        uniqueID: BGManagersData.uniqueID || "",
      });
    } else {
      setFormValues(initialState);
    }
  }, [editMode, BGManagersData]);

  const handleManagerSave = async () => {
    const {
      managerID,
      uniqueID
    } = formValues;

    console.log("Form Values:", formValues);

    // Validation
    if (!managerID) {
      toast.error("Manager should not be left blank.");
      return;
    }

    let url = "";
    try {
      let response;
      if (editMode && managerID) {
        // PUT API - JSON body
        url = `/api/OrganizationMasters/UpdateBusinessGroupManager?ManagerID=${managerID}&UniqueID=${uniqueID || ""}`;
        response = await AxiosInstance1.put(url);

        // if (response.status === 200) {
        //   toast.success("Business Group Manager Updated Successfully");
        //   setRefresh(prev => !prev);
        //   onClose();
        //   return;
        // }
        if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
          const resultMsg = response.data.data.ResultModel[0].result;
          if (resultMsg.toLowerCase().includes("updated")) {
            toast.success("Business Group Manager Updated Successfully");   // success toast
            setRefresh(prev => !prev); // refresh list
            onClose();
          } else if (resultMsg.toLowerCase().includes("already exists")) {
            // Custom message for existing manager
            toast.error("Business Group Manager already exists");
          } else {
            toast.error(resultMsg);     // error toast
          }
        } else {
          toast.error("Failed to insert Business Group Manager.");
        }
      } else {
        // POST API - query params
        url = `/api/OrganizationMasters/PostBusinessGroupManager?ManagerID=${managerID}&BusinessGroupID=${BusinessGroupID}`;
        response = await AxiosInstance1.post(url);

        // if (response.status === 200) {
        //   toast.success("Business Group Manager Saved Successfully");
        //   setRefresh(prev => !prev);
        //   onClose();
        //   return;
        // }
        if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
          const resultMsg = response.data.data.ResultModel[0].result;

          if (resultMsg.toLowerCase().includes("inserted")) {
            toast.success("Business Group Manager Saved Successfully");   // success toast
            setRefresh(prev => !prev); // refresh list
            onClose();
          } else if (resultMsg.toLowerCase().includes("already exists")) {
            // Custom message for existing manager
            toast.error("Business Group Manager already exists");
          } else {
            toast.error(resultMsg);     // error toast
          }
        } else {
          toast.error("Failed to insert Business Group Manager.");
        }
      }

      // toast.error("Failed to save.");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Error while saving Business Group Manager.");
    }
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const params = {
        userID: employeeId,
        FieldName: "business_grp_mngrs",
      };

      const url = `/api/InitiativeDetail/GetDropDownDetails`;
      const ManagerResponse = await AxiosInstance1.get(url, { params });

      const ManagerData = ManagerResponse.data;
      setManagerOptions([
        { key: "", text: "Select Manager" },
        ...ManagerData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: Number(item.id),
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
          <PrimaryButton
            text="Save"
            onClick={handleManagerSave}
          />
        )}
        <PrimaryButton text="Cancel" onClick={onClose} />
      </Box>

      <div className="col-sm-12 text-end form-group">
        <label className="form-label IM_label">
          (<span style={{ color: "red" }}>*</span> Mandatory)
        </label>
      </div>

      <form className="mb-3">
        <Stack tokens={{ childrenGap: 15 }}>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="UnitCode" className="required">
                Manager
              </Label>
              <Dropdown
                id="managerID"
                name="managerID"
                placeholder="Select Manager"
                options={managerOptions}
                selectedKey={formValues.managerID} // bind selected value
                styles={fieldStyle}
                onChange={(e, option) =>
                  setFormValues(prev => ({
                    ...prev,
                    // managerID: option?.key || null
                    managerID: option?.key ? Number(option.key) : null
                  }))
                }
              />
            </Stack.Item>
          </Stack>
        </Stack>
      </form>
    </div>
  );
};

export default EditBG_ManagersTabModal;
