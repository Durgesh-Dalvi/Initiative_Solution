import React, { useEffect, useState } from "react";
import { Box, Checkbox, Drawer, Grid, Tooltip, Typography, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import { Dropdown, getTheme, IconButton, Label, mergeStyles, PrimaryButton, Stack, TextField, DefaultButton, DatePicker } from "@fluentui/react";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import axios from "axios";
import { Table } from "react-bootstrap";
import fetchFilters from "../../../hooks/SearchFilters/filters";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const MilestoneMappingDrawer = ({ open, onClose, initiativesID, actionID, fetchIniStatusList, page }) => { 
  const initialState = {
    projectID: "",
    milestone: "",
    startDate: "",
    endDate: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [rationale, setRationale] = useState("");
  const [numDays, setNumDays] = useState("0");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [relationTypeOptions, setRelationTypeOptions] = useState([]);
  const [natureOfInitiativeOptions, setNatureOfInitiativeOptions] = useState([]);
  const [businessGroupOptions, setBusinessGroupOptions] = useState([]);
  const [selectedBusinessGroup, setSelectedBusinessGroup] = useState(null);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [milestoneStatusOptions, setMilestoneStatusOptions] = useState([]);

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      // Fetch Nature of Initiative options
      const natureResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi&EmpID=${employeeId}`,
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
        //   }
        // }
      );

      if (natureResponse.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      const natureData = natureResponse?.data;
      setNatureOfInitiativeOptions(
        natureData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );

      // Fetch Business Group options
      const data = await fetchFilters();
      setBusinessGroupOptions(
        data?.initiativeBusinessGroupFilter?.map((group) => ({
          key: group.businessGroupID,
          text: group.businessGroup,
          initiativeLocationFilter: group.initiativeLocationFilter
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

  const handleInputChange = (field) => (value) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: value?.target ? value.target.value : value
    }));
  };

  const handleDateChange = (date, field) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      [field]: date || null 
    }));
  };

  const handleModalOpen = () => {
    // If all validations pass, show confirmation modal
    setShowConfirmModal(true);
  };

  const selectProjectData = [
    {
      project: "Canon Implementation",
      milestone: "Milestone 01",
      startDate: "25 Apr 2005",
      endDate: "24 Apr 2006",
      selected: false
    },
    {
      project: "Claims Product Development",
      milestone: "Milestone 02",
      startDate: "25 Apr 2005",
      endDate: "24 Apr 2006",
      selected: false
    },
    {
      project: "Compulink Hardware Maintenance",
      milestone: "Milestone 03",
      startDate: "25 Apr 2005",
      endDate: "24 Apr 2006",
      selected: false
    },
    {
      project: "Corporate Trainings",
      milestone: "Milestone 04",
      startDate: "25 Apr 2005",
      endDate: "24 Apr 2006",
      selected: false
    },
  ];  

  const mapProjectData = [
    {
      title: "Infotech Solutions",
      demandCode: "CR-0374",
      businessGroup: "Construction",
    },
    {
      title: "Wipro Production",
      demandCode: "CR-0374",
      businessGroup: "Core",
    },
    {
      title: "Core",
      demandCode: "CR-0385",
      businessGroup: "C1",
    }
  ];

  const renderSelectMilestoneTable = () => {
    return (
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Project</th>
            <th>Milestone</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Select</th>
          </tr>
        </thead>
        <tbody>
          {selectProjectData.length > 0 ? (
            selectProjectData.map((item) => (
              <tr key={item.actionID}>
                <td>{item.project}</td>
                <td>{item.milestone}</td>
                <td>{item.startDate}</td>
                <td>{item.endDate}</td>
                <td>
                  <Checkbox
                    checked={false}
                  // onChange={(e) =>
                  //   handleSelectItem(e, emp.employeeID, role.roleID)
                  // }
                  // disabled={emp.isDisabled === 1}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={8} style={{ textAlign: "center" }}>
                There are no items to show in this view.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    )
  };

  const renderMilestoneMapTable = () => {
    return (
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Initiative Title</th>
            <th>Initiative Code</th>
            <th>Business Group</th>
            <th>Select</th>
          </tr>
        </thead>
        <tbody>
          {mapProjectData.length > 0 ? (
            mapProjectData.map((item) => (
              <tr key={item.actionID}>
                <td>{item.title}</td>
                <td>{item.demandCode}</td>
                <td>{item.businessGroup}</td>
                <td>
                  <Checkbox
                    checked={false}
                  // onChange={(e) =>
                  //   handleSelectItem(e, emp.employeeID, role.roleID)
                  // }
                  // disabled={emp.isDisabled === 1}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={8} style={{ textAlign: "center" }}>
                There are no items to show in this view.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    )
  };

  // Define styles for the box
  const boxStyle = mergeStyles({
    border: `1px solid ${getTheme().palette.neutralLight}`,
    padding: "20px",
    borderRadius: "5px",
    marginBottom: "20px"
  });

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };
  const fieldStyle = { width: "300px" }; 

  return (
    <div>
      {/* Drawer */}
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        sx={{
          "& .MuiDrawer-paper": {
            width: "70vw", // Set the width of the drawer paper
            boxSizing: "border-box" // Ensure padding is included in width calculation
          }
        }}
      >
        <Box p={3} width="100%">
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Milestone</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          {/* Divider */}
          {/* <Divider sx={{ margin: "16px 0" }} /> */}

          {/* Save Button */}
          <Box display="flex" justifyContent="flex-end" mt={2}>
            <PrimaryButton
              text="Save Mapping"
              onClick={handleModalOpen}
            />
          </Box>

          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Map To : Project (Filter)</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack tokens={{ childrenGap: 15 }}>
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="projectID">Project</Label>
                    <Dropdown
                      id="projectID"
                      placeholder="Select Project"
                      options={natureOfInitiativeOptions}
                      onChange={handleInputChange}
                      selectedKey={formValues.projectID}
                      styles={{ dropdown: fieldStyle }}
                    />
                  </Stack.Item>

                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="startDate">Start Date</Label>
                    <DatePicker
                      // value={parseDate(formValues.submittedOn)} // Populate with data
                      value={formValues.startDate} // Populate with data
                      // onSelectDate={(date) => handleDateChange("submittedOn", date)} // Update value on change
                      onSelectDate={(date) => handleDateChange(date, "startDate")}
                      styles={{ dropdown: fieldStyle }}
                    />
                  </Stack.Item>

                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="endDate">End Date</Label>
                    <DatePicker
                      // value={parseDate(formValues.submittedOn)} // Populate with data
                      value={formValues.endDate} // Populate with data
                      // onSelectDate={(date) => handleDateChange("submittedOn", date)} // Update value on change
                      onSelectDate={(date) => handleDateChange(date, "endDate")}
                      styles={{ dropdown: fieldStyle }}
                    />
                  </Stack.Item>
                </Stack>

                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="milestone">Milestone</Label>
                    <Dropdown
                      id="milestone"
                      placeholder="Select Milestone"
                      options={milestoneStatusOptions}
                      onChange={handleInputChange}
                      selectedKey={formValues.milestone}
                      styles={{ dropdown: fieldStyle }}
                    />
                  </Stack.Item>

                  <Stack.Item styles={{ root: { display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' } }}>
                    <PrimaryButton
                      text="Show"
                      onClick={handleModalOpen}
                      styles={{ root: {margin: "5px"}}}
                    />
                  </Stack.Item>
                </Stack>
              </Stack>
            </AccordionDetails>
          </Accordion>

          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Step 1 : Select Milestones to be mapped</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {renderSelectMilestoneTable()}
            </AccordionDetails>
          </Accordion>

          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Step 2 : Map selected Milestones to...</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {/* Save Button */}
              <Box display="flex" justifyContent="flex-end" mb={1}>
                <PrimaryButton
                  text="Save Mapping"
                  onClick={handleModalOpen}
                />
              </Box>
              {renderMilestoneMapTable()}
            </AccordionDetails>
          </Accordion>
        </Box>
      </Drawer>
    </div>
  );
};

export default MilestoneMappingDrawer;
