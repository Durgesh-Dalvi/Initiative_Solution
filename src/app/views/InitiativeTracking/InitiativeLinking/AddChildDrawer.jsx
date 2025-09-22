import React, { useEffect, useState } from "react";
import { Box, Checkbox, Drawer, Grid, Tooltip, Typography } from "@mui/material";
import { Dropdown, getTheme, IconButton, Label, mergeStyles, PrimaryButton, Stack, TextField, DefaultButton } from "@fluentui/react";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import axios from "axios";
import { Table } from "react-bootstrap";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import fetchFilters from "../../../hooks/SearchFilters/filters";
import AxiosInstance1 from "../../../hooks/AxiosInstance/AxiosInstance1";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";

const AddChildDrawer = ({ isChildDrawerOpen, onClose, initiativesID, InitiativeTitle, setRefresh, canAdd, canEdit }) => {
  const initialState = {
    NatureofInitID: "",
    businessGroupId: "",
    businessGroupName: "",
    initiativeTitle: "",
    relationTypeId: "",
    InitiativeStatus: "",
  };

  console.log("AddChildDrawer InitiativeTitle", InitiativeTitle);

  const [formValues, setFormValues] = useState(initialState);
  const [rationale, setRationale] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [relationTypeOptions, setRelationTypeOptions] = useState([]);
  const [natureOfInitiativeOptions, setNatureOfInitiativeOptions] = useState([]);
  const [businessGroupOptions, setBusinessGroupOptions] = useState([]);
  const [selectedBusinessGroup, setSelectedBusinessGroup] = useState(null);
  const [childInitiativeData, setChildInitiativeData] = useState(null);
  const [selectedChildIniData, setSelectedChildIniData] = useState("");
  const [selectedCheckboxData, setSelectedCheckboxData] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [pageNo, setPageNo] = useState(1);
  const [page, setPage] = useState(1);
  const pageSize = 5; // from API
  const totalPages = 11; // from API
  const [childPages, setChildPages] = useState({}); // key = natureofDemandID or index
  const [showParentSection, setShowParentSection] = useState(false);

  console.log("initiativesID childInitiativeData", initiativesID);

  // Reset table and dropdowns only on drawer reopen
  useEffect(() => {
    if (isChildDrawerOpen) {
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
      setRelationTypeOptions([]); 
      // setNatureOfInitiativeOptions([]); // Reset selected Nature of Initiative
      setNatureOfInitiativeOptions([]); // Reset selected Nature of Initiative
      setSelectedBusinessGroup(null); // Reset selected business group
      setSelectedIds([]); // Clear selected checkbox IDs
      setSelectedCheckboxData(null); // Clear selected checkbox data
      setSelectedChildIniData(""); // Reset selected child initiative data
      setRationale(""); 
      fetchChildInitiativeDetails();
      fetchDropdownOptions(); 
      setShowParentSection(false);
    }
  }, [isChildDrawerOpen]);

  // useEffect(() => {
  //   // Clear selected checkboxes when the page changes
  //   setSelectedIds([]);
  //   setSelectedCheckboxData(null);
  // }, [page]);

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
        fetchChildInitiativeDetails({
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
    const value = option ? option.key : event?.target?.value ?? ""; // updated

    console.log("Field:", fieldId, "| Value:", value); // debug

    setFormValues((prevValues) => {
      const updatedValues = {
        ...prevValues,
        [fieldId]: value,
      };

      // if (fieldId === "businessGroupId" && option) {
      //   updatedValues.businessGroupName = option.text;
      // }     

      if (fieldId === "businessGroupId" && option) {
        // Only set businessGroupName if it's not a placeholder option
        if (option.key === "" || option.text.startsWith("Select")) {
          updatedValues.businessGroupName = "";
        } else {
          updatedValues.businessGroupName = option.text;
        }
      }

      // sessionStorage.setItem(
      //   "AddChildDrawerFormValues",
      //   JSON.stringify(updatedValues)
      // );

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

  const fetchChildInitiativeDetails = async (customFormValues = formValues) => {
    const { NatureofInitID, businessGroupName, initiativeTitle } = customFormValues;

    try {
      const url = `/api/InitiativeTracking/GetInitiativeParentChilDetails?StrInitiativeID=${initiativesID}&StrMode=LINK&NatureofInitID=${NatureofInitID || ""
        // }&BusinessGroup=${businessGroupId || ""}&IntiTitle=${
        }&BusinessGroup=${businessGroupName || ""}&IntiTitle=${initiativeTitle || ""
        }&PageNumber=${pageNo}&PageSize=1`;

      console.log("Fetching with Title:", initiativeTitle);
      console.log("Final API URL:", url);

      const response = await AxiosInstance1.get(url);
      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const data = response.data;
      console.log("API Response Data:", data);
      setChildInitiativeData(data.data);

      setSelectedIds([]);
      setSelectedCheckboxData(null);
      setChildPages({});
    } catch (error) {
      console.error("Fetch error:", error.message); // This will show CORS or network issues
    }
  };

  console.log("childInitiativeData API Response Data:", childInitiativeData);

  useEffect(() => {
    fetchChildInitiativeDetails();
  }, [initiativesID, pageNo]);

  // useEffect(() => {
  //   if (formValues.NatureofInitID) {
  //     fetchChildInitiativeDetails();
  //   }
  // }, [formValues.NatureofInitID]);

  const initiatives = childInitiativeData?.initiatives ?? [];
  // const paginatedInitiatives = initiatives.slice((page - 1) * pageSize, page * pageSize);
  const paginatedInitiatives = initiatives;
  console.log("Child Ini initiatives:", initiatives);
  console.log("Child Ini paginatedInitiatives:", paginatedInitiatives);

  const groupedData = {};
  // moveInitiativeData?.initiatives?.forEach(group => {
  paginatedInitiatives?.forEach((group) => {
    const groupKey = group.natureOfInitiative;
    if (!groupedData[groupKey]) groupedData[groupKey] = [];
    groupedData[groupKey].push(...group.initiativeParentChildDatas);
  });

  const handleCheckboxChange = (event, item) => {
    const isChecked = event.target.checked;

    if (isChecked) {
      setSelectedIds((prev) => [...prev, item.ideaID]);
      setSelectedCheckboxData(item); // optional: for details API
    } else {
      setSelectedIds((prev) => prev.filter((id) => id !== item.ideaID));
    }
  };

  const renderChildInitiativeTable = () => {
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

  // Handle the selection of child initiative checkboxes
  const handleSelectChildSave = () => {
    if (selectedIds.length === 0) {
      toast.error("Please select a child initiative.");
      return;
    }

    const allChildInitiatives = childInitiativeData?.initiatives?.flatMap(
      (parent) => parent.initiativeParentChildDatas || []
    );
    const selectedItems = allChildInitiatives.filter((item) =>
      selectedIds.includes(item.ideaID)
    );
    console.log("handleSelectChildSave selectedItems", selectedItems);
    // const selectedIniIds = selectedItems.map((item) => item.ideaID).join(", "); // Extract selectedTitles and join with commas
    // const selectedTitles = selectedItems.map((item) => item.title).join(", "); // Extract selectedTitles and join with commas
    // setSelectedChildIniData(selectedIniIds);

    // Get existing selected data
    const existingIdsArray = selectedChildIniData ? selectedChildIniData.split(", ") : [];
    const existingTitlesArray = formValues.childIniTitle ? formValues.childIniTitle.split(", ") : [];
    
    // Get new selections
    const newIds = selectedItems.map((item) => item.ideaID.toString());
    const newTitles = selectedItems.map((item) => item.title);
    
    // Combine and remove duplicates
    const combinedIdsArray = [...new Set([...existingIdsArray, ...newIds])];
    const combinedTitlesArray = [...new Set([...existingTitlesArray, ...newTitles])];
    
    // Join back to strings
    const combinedIds = combinedIdsArray.join(", ");
    const combinedTitles = combinedTitlesArray.join(", ");

    setSelectedChildIniData(combinedIds);

    setFormValues((prev) => ({
      ...prev,
      // childIniTitle: selectedTitles || "",
      childIniTitle: combinedTitles || "",
    }));
  };

  // Handle the save button click event for child initiatives
  const handleAddChildSave = async () => {
    // if (selectedChildIniData.length === 0) {
    if (!selectedChildIniData || selectedChildIniData.trim() === "") {
      toast.error("Please select Child Initiative");
      return;
    }
    if (!formValues.relationTypeId) {
      toast.error("Please select Relation Type");
      return;
    }

    try {
      const payload = {
        strMode: "CHILD",
        strParentInitiativeID: String(initiativesID),
        strChildInitiativeID: selectedChildIniData,
        intLinkingTypeID: formValues.relationTypeId,
        strDescription: rationale,
      };

      console.log("handleAddChildSave payload", payload);

      const url = `/api/InitiativeTracking/InsertInitiativeData`;
      const response = await AxiosInstance1.post(url, payload);

      if (response.status === 200) {
        toast.success("Add Child Initiative Saved Successfully!"); // Show success toast
        setRefresh((prev) => !prev);
        onClose();
      } else {
        toast.error("Failed to save child initiative"); // Show error toast
      }
    } catch (error) {
      toast.error("Error saving child initiative"); // Show error toast
    }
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
        open={isChildDrawerOpen}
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
              <Typography variant="h6">Child Initiative</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          <Box className={boxStyle} mt={2}>
            {/* Add Button */}
            <Box display="flex" justifyContent="flex-end">
              {canAdd && canEdit && (
                <PrimaryButton text="Add Child" onClick={handleAddChildSave} />
              )}
            </Box>

            <div className="col-sm-12 text-end form-group">
              <label className="form-label IM_label">
                (<span style={{ color: "red" }}>*</span> Mandatory)
              </label>
            </div>

            <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
              <div className="d-flex justify-content-between align-items-center">
                <Typography variant="small">Link Initiative</Typography>
                <Typography variant="small">
                  Parent Initiative: <strong>{InitiativeTitle}</strong>
                </Typography>
              </div>
            </Box>

            {/* Child Iniiative Top section starts here */}
            <Stack tokens={{ childrenGap: 15, padding: "10px" }}>
              <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                <Stack.Item grow styles={stackItemStyle}>
                  <Label htmlFor="title">
                    Child Initiative <span style={{ color: "red" }}>*</span>
                  </Label>
                  <TextField
                    placeholder="Enter Child Initiative"
                    value={formValues.childIniTitle}
                    onClick={() => setShowParentSection(true)}
                    onChange={handleInputChange}
                    styles={{ dropdown: fieldStyle }}
                    readOnly
                  />
                </Stack.Item>
                <Stack.Item grow styles={stackItemStyle}>
                  <Label htmlFor="relationTypeId">
                    Relation Type <span style={{ color: "red" }}>*</span>
                  </Label>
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
                    label={<>Rationale</>}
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
            {/* Child Initiative Top section end here */}
          </Box>

          {showParentSection && (
            <Box className={boxStyle} mt={2}>
              <Box display="flex" justifyContent="flex-end">
                <PrimaryButton text="Save" onClick={handleSelectChildSave} />
              </Box>

              {/* Child Initiative Filter section start here */}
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
                  <Stack.Item
                    styles={{
                      root: {
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-end",
                      },
                    }}
                  >
                    <PrimaryButton
                      text="Apply"
                      onClick={() => {
                        sessionStorage.setItem("AddChildDrawerFormValues", JSON.stringify(formValues));
                        setPageNo(1);
                        fetchChildInitiativeDetails(formValues)}
                      }
                    />
                  </Stack.Item>
                </Stack>
              </Stack>
              {/* Child Initiative Filter section end here */}

              {/* Child Initiative List View section start here */}
              <div className="mt-3">{renderChildInitiativeTable()}</div>
              {/* Child Initiative List View section end here */}

              {/* Child Initiative Pagination start here */}
              {/* <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: "20px",
                }}
              >
                <IconButton
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page <= 1}
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                  Page {page}
                </Typography>
                <IconButton
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={page >= totalPages}
                >
                  <ArrowForwardIcon />
                </IconButton>
              </Box> */}
              {/* Child Initiative Pagination end here */}
            </Box>
          )}
        </Box>
      </Drawer>
    </div>
  );
};

export default AddChildDrawer;
