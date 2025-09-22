import React, { useState, useEffect } from "react";
import { TextField, Stack, PrimaryButton, Label, Dropdown } from "@fluentui/react";
import { toast } from "react-toastify";
import { format } from "date-fns";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { Box } from "@mui/material";

const EditDeliveryTeamModal = ({
  DU_ID,
  selectedDTData,
  onClose,
  setRefresh,
  canAdd,
  canEdit,
  editMode
}) => {
  console.log("EditDeliveryTeamModal selectedDTData:", selectedDTData);
  const userdata = JSON.parse(sessionStorage.getItem("user"));

  const initialState = {
    GroupID: "",
    GroupName: "",
    GroupCode: "",
    resourceHeadID: null,
  };

  const [formValues, setFormValues] = useState(initialState);
  const [DeliveryTeamOptions, setDeliveryTeamOptions] = useState([]);

  // Added by Gauri for Role Access on 05 Sep 2025
  const canShowSave = (!editMode && canAdd) || (editMode && canEdit);

  useEffect(() => {
    if (editMode && selectedDTData) {
      setFormValues({
        GroupID: selectedDTData.groupID,
        GroupCode: selectedDTData.groupCode || "",
        GroupName: selectedDTData.groupName || "",
        resourceHeadID: selectedDTData.resourceHeadID || null,
        createdBy: userdata?.userName,
        modifiedBy: userdata?.userName,
      });
    } else {
      setFormValues(initialState);
    }
  }, [editMode, selectedDTData]);

  const handleDeliveryTeamsSave = async () => {
    const { GroupID, GroupName, GroupCode, resourceHeadID } = formValues;

    const TrimmedDT_Code = GroupCode?.trim() || "";
    const TrimmedDT_Name = GroupName?.trim() || "";

    if (!TrimmedDT_Name) {
      toast.error("Delivery Team Name should not be left blank.");
      return;
    }
    if (!TrimmedDT_Code) {
      toast.error("Delivery Team Code should not be left blank.");
      return;
    }
    if (!resourceHeadID) {
      toast.error("Delivery Team Head should not be left blank.");
      return;
    }

    try {
      let response;

      if (editMode && GroupID) {
        // === UPDATE ===
        response = await AxiosInstance1.put(
          `/api/OrganizationMasters/UpdateDeliveryTeam`,
          null,
          {
            params: {
              GroupID: formValues.GroupID, // pass existing GroupID
              GroupName: TrimmedDT_Name,
              GroupCode: TrimmedDT_Code,
              ResourceHeadID: resourceHeadID,
              UserName: userdata?.userName,
            },
          }
        );
        
      } else {
        // === INSERT ===
        response = await AxiosInstance1.post(
          `/api/OrganizationMasters/PostDeliveryTeam`,
          null,
          {
            params: {
              GroupName: TrimmedDT_Name,
              GroupCode: TrimmedDT_Code,
              ResourceHeadID: resourceHeadID,
              DeliveryUnitID: DU_ID,
              UserName: userdata?.userName,
            },
          }
        );
      }

      if (response?.status === 200 && response.data?.data?.ResultModel?.length > 0) {
        const resultMsg = response.data.data.ResultModel[0].result;
        if (resultMsg.toLowerCase().includes("inserted") || resultMsg.toLowerCase().includes("updated")) {
          toast.success(`Delivery Team ${editMode ? "Updated" : "Saved"} Successfully`);
          setRefresh((prev) => !prev);
          onClose();
        } else if (resultMsg.toLowerCase().includes("already exists")) {
          // toast.error("Delivery Team already exists");
          toast.error(resultMsg);
        } else {
          toast.error(resultMsg);
        }
      } else {
        toast.error(`Failed to ${editMode ? "update" : "insert"} Delivery Team.`);
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error(`Error while ${editMode ? "updating" : "saving"} Delivery Team.`);
    }
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const params = {
        userID: employeeId,
        // FieldName: "delivery_team",
        FieldName: "business_grp_mngrs",
      };

      const url = `/api/InitiativeDetail/GetDropDownDetails`;
      const DelTeamResponse = await AxiosInstance1.get(url, { params });

      const DelTeamData = DelTeamResponse.data;
      setDeliveryTeamOptions([
        { key: "", text: "Select Delivery Team" },
        ...DelTeamData.data.listInitiativeDetailDropDownEntity.map((item) => ({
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
        {/* Added by Gauri for Role Access on 05 Sep 2025 */}
        {canShowSave && (
          <PrimaryButton
            text="Save"
            onClick={handleDeliveryTeamsSave}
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
              <Label htmlFor="GroupName" className="required">
                	Delivery Team Name
              </Label>
              <TextField
                id="GroupName"
                name="GroupName"
                placeholder="Enter Delivery Team Name"
                value={formValues.GroupName}
                onChange={(e) =>
                  setFormValues({
                    ...formValues,
                    GroupName: e.target.value,
                  })
                }
                maxLength={50}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="GroupCode" className="required">
                	Delivery Team Code
              </Label>
              <TextField
                id="GroupCode"
                name="GroupCode"
                placeholder="Enter Delivery Team Code"
                value={formValues.GroupCode}
                onChange={(e) =>
                  setFormValues({
                    ...formValues,
                    GroupCode: e.target.value,
                  })
                }
                maxLength={10}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="resourceHeadID" className="required">
                	Delivery Team Head
              </Label>
              <Dropdown
                id="resourceHeadID"
                name="resourceHeadID"
                placeholder="Select Delivery Team Head"
                options={DeliveryTeamOptions}
                selectedKey={formValues.resourceHeadID} // bind selected value
                styles={fieldStyle}
                onChange={(e, option) =>
                  setFormValues(prev => ({
                    ...prev,
                    // managerID: option?.key || null
                    resourceHeadID: option?.key ? Number(option.key) : null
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

export default EditDeliveryTeamModal;
