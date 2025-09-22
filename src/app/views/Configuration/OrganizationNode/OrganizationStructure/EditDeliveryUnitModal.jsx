import React, { useState, useEffect } from "react";
import { TextField, Stack, PrimaryButton, Label } from "@fluentui/react";
import { toast } from "react-toastify";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { Box } from "@mui/material";

const EditDeliveryUnitModal = ({
  OU_ID,
  open,
  onClose,
  editMode,
  DeliveryUnitData,
  setRefresh
}) => {
  console.log("EditDeliveryUnitModal DeliveryUnitData:", DeliveryUnitData);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.employeeName;

  const initialState = {
    resourcePoolID: null,
    resourcePoolCode: "",
    resourcePoolName: "",
    createdBy: employeeName,
    modifiedBy: employeeName,
  };

  const [formValues, setFormValues] = useState(initialState);

  useEffect(() => {
    if (editMode && DeliveryUnitData) {
      setFormValues({
        resourcePoolID: DeliveryUnitData.resourcePoolID,
        resourcePoolCode: DeliveryUnitData.resourcePoolCode || "",
        resourcePoolName: DeliveryUnitData.resourcePoolName || "",
        createdBy: employeeName,
        modifiedBy: employeeName,
      });
    } else {
      setFormValues(initialState);
    }
  }, [editMode, DeliveryUnitData]);

  const handleDeliveryUnitSave = async () => {
    const {
      resourcePoolID,              
      resourcePoolCode,
      resourcePoolName,
      createdBy,
      modifiedBy,
    } = formValues;

    console.log("Form Values:", formValues);

    // Trim values before validation
    const TrimmedDU_Code = resourcePoolCode?.trim() || "";
    const TrimmedDU_Name = resourcePoolName?.trim() || "";

    // Validation
    if (!TrimmedDU_Code) {
      toast.error("Delivery Unit Code should not be left blank.");
      return;
    }
    if (!TrimmedDU_Name) {
      toast.error("Delivery Unit Name should not be left blank.");
      return;
    }
    
    let url = "";
    try {
      let response;
      if (editMode && resourcePoolID) {
        // PUT API - JSON body
        url = `/api/OrganizationMasters/UpdateDeliveryUnit?ResourcePoolID=${resourcePoolID}&ResourcePoolName=${TrimmedDU_Name}&ModifiedBy=${modifiedBy}`;
        response = await AxiosInstance1.put(url);
       
        if (response.status === 200) {
          const result =
            response?.data?.data?.ResultModel?.[0]?.result || "";
          if (result.toLowerCase() === "updated") {
            toast.success("Delivery Unit Updated Successfully");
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
        url = `/api/OrganizationMasters/PostDeliveryUnit`;
        response = await AxiosInstance1.post(url, null, {
          params: {
            OUID: OU_ID,
            ResourcePoolName: TrimmedDU_Name,
            ResourcePoolCode: TrimmedDU_Code,
            CreatedBy: createdBy,
          },
        });

        // if (response.status === 200) {
        //   toast.success("Delivery Unit Saved Successfully");
        //   setRefresh(prev => !prev);
        //   onClose();
        //   return;
        // }
        if (response.status === 200) {
          const result =
            response?.data?.data?.ResultModel?.[0]?.result || "";
          if (result.toLowerCase() === "inserted") {
            toast.success("Delivery Unit Saved Successfully");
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
      <Box display="flex" justifyContent="flex-end" gap={1} mt={1}>
        {/* Added by Gauri for Role Access on 29 Apr 2025 */}
        {/* {canEdit && ( */}
        <PrimaryButton text="Save" onClick={handleDeliveryUnitSave} />
        <PrimaryButton text="Cancel"
          onClick={onClose} 
        />
        {/* )} */}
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
              <Label htmlFor="UnitCode" className='required'>Delivery Unit Code</Label>
              <TextField
                id="resourcePoolCode"
                name="resourcePoolCode"
                placeholder="Enter Delivery Unit Code"
                value={formValues.resourcePoolCode}
                onChange={(e) =>
                  setFormValues({ ...formValues, resourcePoolCode: e.target.value.slice(0, 10) })
                }
                disabled={editMode}
                styles={fieldStyle}
                inputProps={{ maxLength: 10 }} 
              />
            </Stack.Item>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="UnitName" className='required'>Delivery Unit Name</Label>
              <TextField
                id="resourcePoolName"
                name="resourcePoolName"
                placeholder="Enter Delivery Unit Name"
                value={formValues.resourcePoolName}
                onChange={(e) =>
                  setFormValues({ ...formValues, resourcePoolName: e.target.value.slice(0, 50) })
                }
                styles={fieldStyle}
              />
            </Stack.Item>
          </Stack>
        </Stack>
      </form>
    </div>
  );
};

export default EditDeliveryUnitModal;
