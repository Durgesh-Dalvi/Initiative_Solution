import React, { useEffect, useState } from "react";
import { Box, Checkbox, Drawer, Grid, Tooltip, Typography } from "@mui/material";
import { Dropdown, getTheme, IconButton, Label, mergeStyles, PrimaryButton, Stack, TextField, Dialog, DialogType, DialogFooter } from "@fluentui/react";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import axios from "axios";
import { Table } from "react-bootstrap";
import fetchFilters from "../../../hooks/SearchFilters/filters";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "../../../hooks/AxiosInstance/AxiosInstance1";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";

const MoveInitiativeDrawer = ({ isMoveDrawerOpen, onClose, initiativesID, InitiativeTitle, setRefresh, canAdd, canEdit }) => { 
  const initialState = {
    NatureofInitID: "",
    businessGroupId: "",
    businessGroupName: "",
    initiativeTitle: "",
    relationTypeId: "",
    InitiativeStatus: "",
  };

  console.log("MoveInitiativeDrawer initiativesID:", initiativesID);
  console.log("MoveInitiativeDrawer InitiativeTitle", InitiativeTitle);

  const [formValues, setFormValues] = useState(initialState);
  const [rationale, setRationale] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [relationTypeOptions, setRelationTypeOptions] = useState([]);
  const [natureOfInitiativeOptions, setNatureOfInitiativeOptions] = useState([]);
  const [businessGroupOptions, setBusinessGroupOptions] = useState([]);
  const [selectedBusinessGroup, setSelectedBusinessGroup] = useState(null);
  const [moveInitiativeData, setMoveInitiativeData] = useState(null);
  const [selectedMoveIniData, setSelectedMoveIniData] = useState(null);
  const [selectedCheckboxData, setSelectedCheckboxData] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showParentSection, setShowParentSection] = useState(false);
  // const [pendingSave, setPendingSave] = useState(false); 
  const [pageNo, setPageNo] = useState(1);
  const [page, setPage] = useState(1);
  // const pageSize = 5; // from API
  // const totalPages = 11; // from API
  const [childPages, setChildPages] = useState({}); // key = natureofDemandID or index

  console.log("initiativesID childInitiativeData", initiativesID);

// useEffect(() => {
//   if (!showConfirmModal && pendingSave) {
//     handleMoveInitiativeSave(true);
//     setPendingSave(false);
//   }
// }, [showConfirmModal, pendingSave]);

  // Reset table and dropdowns only on drawer reopen
  useEffect(() => {
    if (isMoveDrawerOpen) {
      // setFormValues({
      //   NatureofInitID: "",
      //   businessGroupId: "",
      //   initiativeTitle: "",
      // });
      // setFormValues(initialState);
       setFormValues((prev) => ({
        ...initialState,
        NatureofInitID: prev.NatureofInitID || "", // preserve if already set
      }));
      setRationale("");
      setRelationTypeOptions([]);
      setBusinessGroupOptions([]);
      setNatureOfInitiativeOptions([]); // Reset selected business group
      setSelectedBusinessGroup(null); // Reset selected business group
      setSelectedIds([]); // Clear selected checkbox IDs
      setSelectedCheckboxData(null); // Clear selected checkbox data
      setSelectedMoveIniData(null); // Reset selected parent initiative data
      setRationale(""); 
      fetchMoveInitiativeDetails();
      fetchDropdownOptions(); 
      setShowParentSection(false);
    }
  }, [isMoveDrawerOpen]);

  // Added by Gauri to Clear checkboxes whenever any child page is changed on 30 May 2025
  useEffect(() => {
    setSelectedIds([]);
    setSelectedCheckboxData(null);
  }, [JSON.stringify(childPages)]);  

  const handleChildPageChange = (id, direction) => {
    setChildPages((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + direction),
    }));
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      // Fetch Nature of Initiative options
      const NOI_Url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi&EmpID=${employeeId}`;
      const natureResponse = await AxiosInstance1.get(NOI_Url);

      // if (!natureResponse.ok) {
      if (natureResponse.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      // const natureData = await natureResponse.json();
      const natureData = natureResponse.data;
      // setNatureOfInitiativeOptions(
      //   natureData.data.listInitiativeDetailDropDownEntity.map((item) => ({
      //     key: item.id,
      //     text: item.name,
      //   }))
      // );

      const natureOptions = natureData.data.listInitiativeDetailDropDownEntity.map((item) => ({
        key: item.id,
        text: item.name,
      }));

      setNatureOfInitiativeOptions(natureOptions);

      // Set first option as default and fetch data manually
      if (natureOptions.length > 0) {
        const firstNOIKey = natureOptions[0].key;

        // Set default value in form state
        setFormValues((prev) => ({
          ...prev,
          NatureofInitID: firstNOIKey,
        }));

        // Manually fetch list data with updated default
        fetchMoveInitiativeDetails({
          ...formValues,
          NatureofInitID: firstNOIKey,
        });
      }

      // Fetch Relation Type options
      const url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=initiativerelationId&EmpID=${employeeId}`;
      const relationTypeResponse = await AxiosInstance1.get(url);

      // if (!iniStatusResponse.ok) {
      if (relationTypeResponse.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      const relationTypeData = relationTypeResponse.data;
      setRelationTypeOptions(
        relationTypeData.data.listInitiativeDetailDropDownEntity.map((item) => ({
            key: item.id,
            text: item.name,
          })
        )
      );

      // Fetch Business Group options
      const businessGroupData = await fetchFilters();
      setBusinessGroupOptions(
        businessGroupData?.initiativeBusinessGroupFilter?.map((group) => ({
          key: group.businessGroupID,
          text: group.businessGroup,
          initiativeLocationFilter: group.initiativeLocationFilter,
        }))
      );
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    // Retrieve saved form values from sessionStorage
    const savedFormValues = JSON.parse(sessionStorage.getItem("formValues"));
    if (savedFormValues) {
      setFormValues(savedFormValues);
      setSelectedBusinessGroup(savedFormValues.businessGroupId || null);
    }

    fetchDropdownOptions();
  }, []);

  const handleTextChange = (event, newValue) => {
    const fieldId = event.target.id || event.target.name;
    const value = newValue ?? "";

    console.log("Text Change:", fieldId, "| Value:", value);

    setFormValues((prev) => {
      const updated = {
        ...prev,
        [fieldId]: value,
      };
      // sessionStorage.setItem("AddChildDrawerFormValues", JSON.stringify(updated));
      return updated;
    });
  };  

  const handleInputChange = (event, option) => {
    const fieldId = event?.target?.id || event?.target?.name;
    const value = option ? option.key : event?.target?.value ?? ""; // ✅ updated
  
    console.log("Field:", fieldId, "| Value:", value); // ✅ debug
  
    setFormValues((prevValues) => {
      const updatedValues = {
        ...prevValues,
        [fieldId]: value,
      };
  
      // if (fieldId === "businessGroupId" && option) {
      //   updatedValues.businessGroupName = option.text;
      // }

      // Only set businessGroupName if it's not a placeholder option
      if (fieldId === "businessGroupId" && option) {
        if (option.key === "" || option.text.startsWith("Select")) {
          updatedValues.businessGroupName = "";
        } else {
          updatedValues.businessGroupName = option.text;
        }
      }
  
      sessionStorage.setItem(
        "MoveIniDrawerFormValues",
        JSON.stringify(updatedValues)
      );
  
      return updatedValues;
    });
  
    if (fieldId === "businessGroupId") {
      setSelectedBusinessGroup(option?.key || null);
  
      // if (value === "") {
      //   setFormValues((prev) => ({
      //     ...prev,
      //     organizationUnitId: "",
      //   }));
      // }

      if (value === "" || !value) {
        setFormValues((prev) => ({
          ...prev,
          organizationUnitId: "",
          businessGroupName: "", // Ensure businessGroupName is also cleared
        }));
      }
    }
  };
   
  useEffect(() => {
    setPageNo(page);
  }, [page]);

  const fetchMoveInitiativeDetails = async (customFormValues = formValues) => {
    const { NatureofInitID, businessGroupName, initiativeTitle } = customFormValues;

    try {
      const url = `/api/InitiativeTracking/GetInitiativeParentChilDetails?StrInitiativeID=${initiativesID}&StrMode=MOVE&NatureofInitID=${NatureofInitID || ''}&BusinessGroup=${businessGroupName || ''}&IntiTitle=${initiativeTitle || ''}&PageNumber=${pageNo}&PageSize=1`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status); 
        return;
      }

      const data = response.data;
      console.log("API Response Data:", data);
      setMoveInitiativeData(data.data);
      
      setSelectedIds([]);
      setSelectedCheckboxData(null);
      setChildPages({});
    } catch (error) {
      console.error("Fetch error:", error.message); // This will show CORS or network issues
    }
  };

  console.log("moveInitiativeData API Response Data:", moveInitiativeData);


  useEffect(() => {
    fetchMoveInitiativeDetails();
  }, [initiativesID, pageNo]);

  // useEffect(() => {
  //   if (formValues.NatureofInitID) {
  //     fetchMoveInitiativeDetails();
  //   }
  // }, [formValues.NatureofInitID]);

  const initiatives = moveInitiativeData?.initiatives ?? [];
  // const paginatedInitiatives = initiatives.slice((page - 1) * pageSize, page * pageSize);
  const paginatedInitiatives = initiatives;
  console.log("Move Ini initiatives:", initiatives);
  console.log("Move Ini paginatedInitiatives:", paginatedInitiatives);

  // const groupedData = {};
  // moveInitiativeData?.forEach(group => {
  //   const groupKey = group.natureOfInitiative;
  //   if (!groupedData[groupKey]) groupedData[groupKey] = [];
  //   groupedData[groupKey].push(...group.initiativeParentChildDatas);
  // });  

  const groupedData = {};
  // moveInitiativeData?.initiatives?.forEach(group => {
  paginatedInitiatives?.forEach((group) => {
    const groupKey = group.natureOfInitiative;
    if (!groupedData[groupKey]) groupedData[groupKey] = [];
    groupedData[groupKey].push(...group.initiativeParentChildDatas);
  });

  // const handleCheckboxChange = (event, item) => {
  //   const isChecked = event.target.checked;

  //   if (isChecked) {
  //     setSelectedIds((prev) => [...prev, item.ideaID]);
  //     setSelectedCheckboxData(item); // optional: for details API
  //   } else {
  //     setSelectedIds((prev) => prev.filter((id) => id !== item.ideaID));
  //   }
  // };

  const handleCheckboxChange = (event, item) => {
    const isChecked = event.target.checked;
  
    if (isChecked) {
      // Deselect all others and select only this one
      setSelectedIds([item.ideaID]);
      setSelectedCheckboxData(item);
    } else {
      // Uncheck this item
      setSelectedIds([]);
      setSelectedCheckboxData(null);
    }
  };  

  const renderMoveInitiativeTable = () => {
    if (!paginatedInitiatives || paginatedInitiatives.length === 0) {
      return (
        <Box mb={2}>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th className="col-sm-2">Nature of Initiative</th>
                <th className="col-sm-5">Initiative Title</th>
                <th className="col-sm-2">Initiative Code</th>
                <th className="col-sm-3">Business Group</th>
                <th className="">Select</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} style={{ textAlign: "center" }}>
                  There are no items to show in this view.
                </td>
              </tr>
            </tbody>
          </Table>
        </Box>
      );
    }

    return paginatedInitiatives.map((initiative) => {
      const childPage = childPages[initiative.natureofDemandID] || 1;
      const children = initiative.initiativeParentChildDatas || [];
      const pageSize = 5;
      const totalChildPages = Math.ceil(initiative.childCount / pageSize);
      const paginatedChildren = children.slice(
        (childPage - 1) * pageSize,
        childPage * pageSize
      );
  
      return (
        <Box key={initiative.natureofDemandID} mb={2}>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th className="col-sm-2">Nature of Initiative</th>
                <th className="col-sm-5">Initiative Title</th>
                <th className="col-sm-2">Initiative Code</th>
                <th className="col-sm-3">Business Group</th>
                <th className="">Select</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  colSpan={5}
                  style={{ backgroundColor: "#f0f0f0", fontWeight: "bold" }}
                >
                  {initiative.natureOfInitiative}
                </td>
              </tr>
              {paginatedChildren.length > 0 ? (
                paginatedChildren.map((item) => (
                  <tr key={item.ideaID}>
                    <td></td>
                    <td>{item.title}</td>
                    <td>{item.initiativeCode}</td>
                    <td>{item.businessGroup}</td>
                    <td>
                      <Checkbox
                        onChange={(event) => handleCheckboxChange(event, item)}
                        checked={selectedIds.includes(item.ideaID)}
                      />
                      {/* <Checkbox
                        onChange={(event) => handleCheckboxChange(event, item)}
                        checked={Array.isArray(selectedIds) && selectedIds.includes(item.ideaID)}
                      /> */}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    There are no items to show in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>

          {/* Pagination for child initiatives */}
          <Box
            sx={{ display: "flex", justifyContent: "center", marginTop: "10px" }}
          >
            <IconButton
              onClick={() =>
                handleChildPageChange(initiative.natureofDemandID, -1)
              }
              disabled={childPage <= 1}
            >
              <ArrowBackIcon />
            </IconButton>
            <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
              Page {childPage}
            </Typography>
            <IconButton
              onClick={() =>
                handleChildPageChange(initiative.natureofDemandID, 1)
              }
              disabled={childPage >= totalChildPages}
            >
              <ArrowForwardIcon />
            </IconButton>
          </Box>
        </Box>
      );
    });
  };

  // Handle the selection of move initiative checkboxes
  const handleSelectMoveIniSave = () => {
    if (selectedIds.length === 0) {
      toast.error("Please select a parent initiative.");
      return;
    }

    const allChildInitiatives = moveInitiativeData?.initiatives?.flatMap(parent => parent.initiativeParentChildDatas || []);
    const selectedItems = allChildInitiatives.filter(item => selectedIds.includes(item.ideaID));
    console.log("handleSelectChildSave selectedItems", selectedItems);
    const selectedIniIds = selectedItems.map(item => item.ideaID).join(", ");    // Extract selectedTitles and join with commas
    const selectedTitles = selectedItems.map(item => item.title).join(", ");    // Extract selectedTitles and join with commas
    setSelectedMoveIniData(selectedIniIds);

    setFormValues((prev) => ({
      ...prev,
      childIniTitle: selectedTitles || ""
    }));
  };

  // const handleIniModalOpen = () => {
  //   // If all validations pass, show confirmation modal
    
  //   if (!selectedMoveIniData) {
  //     setShowConfirmModal(true);
  //     return;
  //   }
    
  //   if (selectedMoveIniData && !formValues.relationTypeId) {
  //     toast.error("Please select Relation Type");
  //     return;
  //   }
  // };

  // Handle the save button click event for move initiatives - main entry point
  const handleMoveInitiativeSave = () => {
    performSave();
  };

   // Handle confirmation from modal
  const handleModalConfirm = async () => {
    setShowConfirmModal(false);
    // Call save function directly after closing modal
    await performSave(true); // Pass skipParentCheck=true
  };

  // Handle the save button click event for move initiatives
  const performSave = async (skipParentCheck = false) => {
    // if (selectedMoveIniData && !formValues.relationTypeId) {
    //   toast.error("Please select Relation Type");
    //   return;
    // }
     
    // if (!selectedMoveIniData) {
    //   setShowConfirmModal(true); // Just open modal
    //   return;
    // }

    // If no parent initiative is selected and user hasn't confirmed yet
    if (!selectedMoveIniData && !skipParentCheck) {
      setShowConfirmModal(true);
      return;
    }
    if (selectedMoveIniData && !formValues.relationTypeId) {
      toast.error("Please select Relation Type");
      return;
    }

    try {
      const payload = {
        strMode: "PARENT",
        strParentInitiativeID: selectedMoveIniData || "",
        strChildInitiativeID: String(initiativesID),
        intLinkingTypeID: formValues.relationTypeId || 0,
        strDescription: rationale
      };

      console.log("handleAddChildSave payload", payload);

      const url = `/api/InitiativeTracking/InsertInitiativeData`;
      const response = await AxiosInstance1.post(url, payload);

      if (response.status === 200) {
        toast.success("Move Initiative Saved Successfully!"); // Show success toast        
        setRefresh((prev) => !prev);
        onClose();
      } else {
        toast.error("Failed to save move initiative"); // Show error toast
      }
    } catch (error) {
      toast.error("Error saving move initiative"); // Show error toast
    } 
    // finally {
    //   setIsConfirmed(false); // Reset flag after save
    // }
  };
  
  // Define styles for the box
  const boxStyle = mergeStyles({
    border: `1px solid ${getTheme().palette.neutralLight}`,
    padding: "20px",
    borderRadius: "5px",
    marginBottom: "20px",
  });

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px",
    },
  };
  const fieldStyle = { width: "300px" };

  return (
    <div>
      {/* Drawer */}
      <Drawer
        anchor="right"
        open={isMoveDrawerOpen}
        onClose={onClose}
        sx={{
          "& .MuiDrawer-paper": {
            width: "80vw", // Set the width of the drawer paper
            boxSizing: "border-box", // Ensure padding is included in width calculation
          },
        }}
      >
        <Box p={3} width="100%">
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Move Initiative </Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          <Box className={boxStyle} mt={2}>
            {/* Move Initiative Button */}
            <Box display="flex" justifyContent="flex-end">
              {canAdd && canEdit && (
                <PrimaryButton
                  text="Move Initiative"
                  // onClick={handleIniModalOpen}
                  onClick={handleMoveInitiativeSave}
                />
              )}
            </Box>

            <div className="col-sm-12 text-end form-group">
              <label className="form-label IM_label">
                (<span style={{ color: "red" }}>*</span> Mandatory)
              </label>
            </div>

            <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
              <div className="d-flex justify-content-between align-items-center">
                <Typography variant="small">Move Initiative</Typography>
                <Typography variant="small">Initiative: <strong>{InitiativeTitle}</strong></Typography>
              </div>
            </Box>

            {/* Move Initiative Top section starts here */}
            <Stack tokens={{ childrenGap: 15, padding: "10px" }}>
              <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                <Stack.Item grow styles={stackItemStyle}>
                  <Label htmlFor="title">Parent Initiative</Label>
                  <TextField
                    placeholder="Enter Parent Initiative"
                    value={formValues.childIniTitle}
                    onClick={() => setShowParentSection(true)}
                    onChange={handleInputChange}
                    styles={{ dropdown: fieldStyle }}
                    readOnly
                  />
                </Stack.Item>
                <Stack.Item grow styles={stackItemStyle}>
                  <Label htmlFor="relationTypeId">Relation Type <span style={{ color: "red" }}>*</span></Label>
                  <Dropdown
                    id="relationTypeId"
                    placeholder="Select Relation Type"
                    options={relationTypeOptions}
                    onChange={handleInputChange}
                    selectedKey={formValues.relationTypeId}
                    styles={{ dropdown: fieldStyle }}
                  />
                </Stack.Item>
                <Stack.Item grow styles={stackItemStyle}>
                  <TextField
                    label={
                      <>
                        Rationale
                      </>
                    }
                    multiline
                    iniStatusData={1}
                    fullWidth
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    styles={{ dropdown: fieldStyle }}
                  />
                </Stack.Item>
              </Stack>
            </Stack>
            {/* Move Initiative Top section end here */}
          </Box>

          {showParentSection && (
            <Box className={boxStyle} mt={2}>
              <Box display="flex" justifyContent="flex-end">
                <PrimaryButton
                  text="Save"
                  onClick={handleSelectMoveIniSave}
                />
              </Box>

              {/* Move Initiative Filter section start here */}
              <Stack tokens={{ childrenGap: 15 }}>
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="NatureofInitID">Nature of Initiative</Label>
                    <Dropdown
                      id="NatureofInitID"
                      placeholder="Select Nature of Initiative"
                      // options={natureOfInitiativeOptions}
                      options={[
                        { key: '', text: 'Select Nature of Initiative' }, 
                        ...natureOfInitiativeOptions
                      ]}
                      onChange={handleInputChange}
                      selectedKey={formValues.NatureofInitID}
                      styles={{ dropdown: fieldStyle }}
                    />
                  </Stack.Item>

                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="businessGroupId">Business Group</Label>
                    <Dropdown
                      id="businessGroupId"
                      placeholder="Select Business Group"
                      // options={businessGroupOptions}
                      options={[
                        { key: '', text: 'Select Business Group' }, 
                        ...businessGroupOptions
                      ]}
                      onChange={handleInputChange}
                      selectedKey={formValues.businessGroupId}
                      styles={{ dropdown: fieldStyle }}
                    />
                  </Stack.Item>
                </Stack>

                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="initiativeTitle">Initiative Title</Label>
                    <TextField
                      id="initiativeTitle"
                      name="initiativeTitle"
                      placeholder="Enter Initiative Title"
                      value={formValues.initiativeTitle}
                      onChange={handleTextChange}
                      styles={{ dropdown: fieldStyle }}
                    />
                  </Stack.Item>
                  <Stack.Item styles={{ root: { display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' } }}>
                    <PrimaryButton
                      text="Apply"
                      // onClick={() => fetchMoveInitiativeDetails(formValues)}
                      onClick={() => {
                        sessionStorage.setItem("MoveIniDrawerFormValues", JSON.stringify(formValues));
                        setPageNo(1);
                        fetchMoveInitiativeDetails(formValues)}
                      }
                    />
                  </Stack.Item>
                </Stack>
              </Stack>
              {/* Move Initiative Filter section end here */}

              {/* Move Initiative List View section start here */}
              <div className="mt-4">{renderMoveInitiativeTable()}</div>
              {/* Move Initiative List View section end here */}

              {/* Move Initiative Pagination start here */}
              {/* <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
                <IconButton onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={page <= 1}>
                  <ArrowBackIcon />
                </IconButton>
                <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                  Page {page}
                </Typography>
                <IconButton onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={page >= totalPages}>
                  <ArrowForwardIcon />
                </IconButton>
              </Box> */}

              {/* Move Initiative Pagination end here */}
            </Box>
          )}
        </Box>

        <Dialog
          hidden={!showConfirmModal}
          onDismiss={() => setShowConfirmModal(false)}
          dialogContentProps={{
            type: DialogType.normal,
            title: "Confirm Save",
            subText:
              `This initiative will work as Independent Initiative if Parent Initiative is left blank are you sure to move it?`,
          }}
        >
          <DialogFooter>
            {/* <PrimaryButton onClick={handleMoveInitiativeSave} text="Ok" /> */}
            {/* <PrimaryButton  
              // onClick={() => {
              //   // setShowConfirmModal(false);
              //   // handleMoveInitiativeSave(true); // Pass skipParentCheck=true
              //   setShowConfirmModal(false);
              //   // setPendingSave(true);
              // }}
              onClick={() => {handleModalConfirm}}
              text="Ok"
            /> */}
            <PrimaryButton onClick={handleModalConfirm} text="Ok" />
            <PrimaryButton onClick={() => setShowConfirmModal(false)} text="Cancel" />
          </DialogFooter>
        </Dialog>
      </Drawer>
    </div>
  );
};

export default MoveInitiativeDrawer;
