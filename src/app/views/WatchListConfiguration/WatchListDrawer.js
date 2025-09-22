

import React, { useState, useEffect } from "react";
import {
  Drawer,
  Box,
  Tabs,
  Tab,
  Button,
  Typography,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  Checkbox,
} from "@mui/material";
// import { Table } from "react-bootstrap";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
// import { Dropdown } from "@fluentui/react";
import { DefaultButton, Stack } from "@fluentui/react";

// import Tooltip from "@mui/material/Tooltip";
import { Dropdown, PrimaryButton } from "@fluentui/react";
import { Col, Form, Row, Table } from "react-bootstrap";
import fetchFilters from "../../hooks/SearchFilters/filters";
import { toast } from "react-toastify";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const WatchListDrawer = ({
  isDrawerOpen,
  handleCloseDrawer,
  activeTab,
  setActiveTab,
  initiativeTitle,
  selectedInitiativeId,
  employeeWatchList, }) => {
  const initialState = {
    businessGroupId: "",
    organizationUnitId: "",
    roleId: "",
  };
  console.log("Selected Initiative ID:", selectedInitiativeId);
  // setFormValues(initialState); // Reset to initial state
  const [departmentOptions, setDepartmentOptions] = useState([]);

  const [formValues, setFormValues] = useState(initialState);
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedOrgUnit, setSelectedOrgUnit] = useState(null);
  const [roleOptions, setRoleOptions] = useState([]);
  const [auditors, setAuditors] = useState([]);
  const [vendorList, setVendorList] = useState([]);
  const [selectedAuditors, setSelectedAuditors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [businessGroupOptions, setBusinessGroupOptions] = useState([]);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [selectedItems, setSelectedItems] = useState({});

  const [selectedBusinessGroup, setSelectedBusinessGroup] = useState(
    formValues.businessGroupId || null // Load saved selection
  );

  // const itemsPerPage = 5;
  const [searchFilters, setSearchFilters] = useState({
    businessGroupId: "",
    organizationUnitId: "",
    roleId: "",
  });

  useEffect(() => {
    const storedAuditors = sessionStorage.getItem("selectedAuditors");
    if (storedAuditors) {
      setSelectedAuditors(JSON.parse(storedAuditors));
    } else {
      setSelectedAuditors([]); // Reset if no stored auditors
    }
  }, []);

  // Modified by Gauri to update filter data on 08 Apr 2025
  const handleInputChange = (event, option) => {
    const fieldId = event.target.id || event.target.name;
    const value = option ? option.key : ""; // Handle when option is null or undefined
    
    // Update form values
    setFormValues(prevValues => {
      const updatedValues = {
        ...prevValues,
        [fieldId]: value
      };
      
      // Store in session storage
      sessionStorage.setItem(
        "watchListDrawerFormValues",
        JSON.stringify(updatedValues)
      );
      
      return updatedValues;
    });
    
    // Set UI selection state
    if (fieldId === "businessGroupId") {
      setSelectedBusinessGroup(value);
      
      // When resetting, also reset dependent field
      if (value === "") {
        setFormValues(prev => ({
          ...prev,
          organizationUnitId: ""
        }));
      }
    }
  };

  //  Trigger fetch after state updates
  // Commented and Added by Gauri to update filter data on 08 Apr 2025
  // useEffect(() => {
  //   if (formValues.businessGroupId || formValues.organizationUnitId || formValues.roleId) {
  //     fetchAuditors();
  //   }
  // }, [formValues]);

  useEffect(() => {
    // Fetch auditors even when values are reset to empty
    fetchAuditors();
  }, [formValues]);

  useEffect(() => {
    // Update organization unit options based on the selected business group
    if (selectedBusinessGroup) {
      const businessGroup = businessGroupOptions.find((bg) => bg.key === selectedBusinessGroup);
      if (businessGroup) {
        setOrganizationUnitOptions(
          businessGroup.initiativeLocationFilter.map((location) => ({
            key: location.locationID,
            text: location.location
          }))
        );
      } else {
        setOrganizationUnitOptions([]);
      }
    } else {
      setOrganizationUnitOptions([]); // Clear options if no business group is selected
    }
  }, [selectedBusinessGroup, businessGroupOptions]);

  // useEffect(() => {
  //   // setSelectedRole(null); // Clear selectedRole state
  //   fetchDropdownOptions();
  //   fetchAuditors(); // Ensure initial load of data
  //   fetchVendor();
  // }, []);

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const initiativesID = 1; // replace with your actual initiativesID
      // Fetch Role options
      const natureResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?IdeaId=${initiativesID}&userID=${employeeId}&FieldName=roleid`,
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
      setRoleOptions(
        natureData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );


      // Fetch Business Group options
      const data = await fetchFilters(); // Call the imported filters function
      console.log("Filters", data);
      setBusinessGroupOptions(
        data?.initiativeBusinessGroupFilter?.map((group) => ({
          key: group.businessGroupID,
          text: group.businessGroup,
          initiativeLocationFilter: group.initiativeLocationFilter // Add locations to the group
        }))
      );

    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }

  };

  // Reset table and dropdowns only on drawer reopen
  useEffect(() => {
    if (isDrawerOpen) {
      setFormValues({
        businessGroupId: "",
        organizationUnitId: "",
        roleId: "",
      });
      setSelectedBusinessGroup(null); // Reset selected business group
      setOrganizationUnitOptions([]); // Reset selected organization unit
      setAuditors([]); // Reset table on drawer reopen
      fetchDropdownOptions();
      fetchAuditors();
      fetchVendor();
    }
  }, [isDrawerOpen]);

  // Added by Gauri to reset all states when close drawer on 03 Apr 2025
  const handleDrawerClose  = () => {
    setFormValues(initialState);
    setSelectedRole(null);
    setSelectedDepartment(null);
    setSelectedOrgUnit(null);
    setSelectedAuditors([]);
    setSelectedVendors([]);
  
    fetchAuditors(); 
    fetchVendor(); 
  
    if (handleCloseDrawer) {
      handleCloseDrawer(); // Call the parent function to close the drawer
    }
  };
  
  console.log("Auditors State:", auditors);

  // useEffect(() => {
  //   console.log("Selected Initiative ID:", selectedInitiativeId);
  //   if (selectedInitiativeId) {
  //     fetchAuditors();
  //   }
  // }, [selectedInitiativeId, searchFilters]);
  
  // useEffect(() => {
  //   console.log("Selected Initiative ID:", selectedInitiativeId);
  //   if (selectedInitiativeId) {
  //     fetchVendor();
  //   }
  // }, [selectedInitiativeId, searchFilters]);

  // useEffect(() => {
  //   fetchAuditors();
  // }, [selectedRole, selectedOrgUnit, selectedDepartment]); // Include currentPage
 
  // Added by Gauri to update checkbox states for employee on 03 Apr 2025
  const handleCheckboxChange = (event, auditor) => {
    const { checked } = event.target;
    setSelectedAuditors((prevSelected) => {
      const updatedList = checked
        ? [...prevSelected, auditor.employeeID] // Add selected auditor
        : prevSelected.filter((id) => id !== auditor.employeeID); // Remove if unchecked
  
      console.log("Updated Selected Auditors:", updatedList); // Debugging
  
      return updatedList;
    });
  };   

  // Added by Gauri to update checkbox states for vendor on 03 Apr 2025
  const handleVendorCheckboxChange = (event, vendor) => {
    const { checked } = event.target;
    setSelectedVendors((prevSelected) => {
      const updatedList = checked
        ? [...prevSelected, vendor.employeeID]
        : prevSelected.filter((id) => id !== vendor.employeeID);

      console.log("Updated Selected Vendors:", updatedList);

      return updatedList;
    });
  }; 
  
  // useEffect(() => {
  //   console.log("Employee Watch List:", employeeWatchList);
  // }, [employeeWatchList]);

  // Modified by Gauri to fetch selected employees checked on 03 Apr 2025
  const fetchAuditors = async () => {
    try {
      const initiativeId = selectedInitiativeId || "";
      const { businessGroupId, organizationUnitId, roleId } = formValues;
      const flag = 1;

      console.log("API Params:", { businessGroupId, organizationUnitId, roleId });

      const response = await AxiosInstance1.get(
        `/api/InitiativeList/GetEmployeeWatchList?Flag=1&IdeaID=${initiativeId}&BG=${businessGroupId || ''}&OU=${organizationUnitId || ''}&Role=${roleId || ''}`,
        // {
        //   method: "GET",
        //   headers: { Authorization: `Bearer ${sessionStorage.getItem("access_token")}` },
        // }
      );

      if (!response.status || response.status !== 200) throw new Error("Failed to fetch auditors");
      const result = response?.data;
      console.log("Fetched Data:", result.data);

      setAuditors(result.data?.listOfEmployeeWatchListConfigurationEntity || []);
    } catch (error) {
      console.error("Error fetching auditors:", error);
    }
  };

  // Modified by Gauri to fetch selected vendors checked on 03 Apr 2025
  const fetchVendor = async () => {
    const initiativeId = selectedInitiativeId || ""; // Use default value if not set
    console.log("Using Initiative ID:", initiativeId); // Debugging line
    // const flag = activeTab === 0 ? 0 : 1;
    const flag = 0;

    try {
      const response = await AxiosInstance1.get(
        `/api/InitiativeList/GetVendorWatchListConfiguration?Flag=${flag}&IdeaID=${initiativeId}`,
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
        //   },
        // }
      );

      if (response.status !== 200) throw new Error("Failed to fetch vendor");
      const result = response?.data;
      // setVendorList(result.data?.listExternalAuditAuditorEntity || []);
      setVendorList(
        result.data?.listOfVendorWatchListConfigurationEntity || []
      );
    } catch (error) {
      console.error("Error fetching vendor:", error);
    }
  };

  // Added by Gauri to show selected employees checked on 03 Apr 2025
  useEffect(() => {
    if (auditors.length > 0) {
      const preselectedAuditors = auditors
        .filter((auditor) => auditor.isSelected === 1)
        .map((auditor) => auditor.employeeID);
  
      setSelectedAuditors(preselectedAuditors);
    }
  }, [auditors]);

  // Added by Gauri to show selected vendors checked on 03 Apr 2025
  useEffect(() => {
    if (vendorList.length > 0) {
      const preselectedVendors = vendorList
        .filter((vendor) => vendor.isSelected === 1)
        .map((vendor) => vendor.employeeID);
  
      setSelectedVendors(preselectedVendors);
    }
  }, [vendorList]);  

  // Added by Gauri to save selected employees checked on 03 Apr 2025
  const handleEmployeeSave = async () => {
    const initiativeId = selectedInitiativeId || "";

    const newlySelectedAuditors = selectedAuditors.filter((auditorID) => {
      const auditor = auditors.find((a) => a.employeeID === auditorID);
      return auditor && auditor.isSelected !== 1;
    });

    if (newlySelectedAuditors.length === 0) {
      toast.error("Please select at least one entry");
      return;
    }

    const auditorsString = newlySelectedAuditors.join(",");
    console.log("Final Auditors String:", auditorsString);

    try {
      const response = await AxiosInstance1.post(
        `/api/InitiativeList/PostWatchListApprovers?InitiativeID=${initiativeId}&strSelected=${auditorsString}&LoginType=E`,
        {
          // method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
          },
          // body: JSON.stringify(payload),
        }
      );

      if (response.status !== 200) throw new Error("Failed to save employee data");

      // console.log("Payload:", payload); // Ensure InitiativeID is in the payload
      toast.success("Employee saved successfully!!");
      handleCloseDrawer();
      setActiveTab(0);    // Added by Gauri to reset to Employee tab on 09 Apr 2025
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error(" Failed to save data. Please try again.");
    }
  };

  // Added by Gauri to save selected vendors checked on 03 Apr 2025
  const handleVendorSave = async () => {
    const initiativeId = selectedInitiativeId || "";

    const newlySelectedVendors = selectedVendors.filter((employeeID) => {
      const vendor = vendorList.find((v) => v.employeeID === employeeID);
      return vendor && vendor.isSelected !== 1;
    });

    if (newlySelectedVendors.length === 0) {
      toast.error("Please select at least one entry");
      return;
    }

    const vendorsString = newlySelectedVendors.join(",");
    console.log("Final Vendors String:", vendorsString);

    try {
      const response = await AxiosInstance1.post(
        `/api/InitiativeList/PostWatchListApprovers?InitiativeID=${initiativeId}&strSelected=${vendorsString}&LoginType=C`,
        {
          // method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
          },
          // body: JSON.stringify(payload),
        }
      );

      if (response.status !== 200) throw new Error("Failed to save employee data");

      // console.log("Payload:", payload); // Ensure InitiativeID is in the payload
      toast.success("Vendor saved successfully!");
      handleCloseDrawer();
      setActiveTab(0);  // Added by Gauri to reset to Employee tab on 09 Apr 2025
    } catch (error) {
      console.error("Error saving vendor data:", error);
      toast.error(" Failed to save data. Please try again.");
    }
  };

  return (
    <Drawer
      anchor="right"
      open={isDrawerOpen}
      // onClose={handleCloseDrawer}
      // onClose={handleDrawerClose}  
      onClose={() => {
        handleDrawerClose();
        setActiveTab(0); // Added by Gauri to reset to Employee tab on 07 Apr 2025
      }}
      PaperProps={{ sx: { width: "70vw", padding: 2 } }}
    >
      <div
        className="mb-1"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#f5f5f5",
          padding: "10px",
        }}
      >
        <Typography variant="h6"> Watch List Configuration Details</Typography>
        <IconButton onClick={handleDrawerClose}>
          <Tooltip title="Close">
            <CloseIcon />
          </Tooltip>
        </IconButton>
      </div>

      <Tabs
        value={activeTab}
        onChange={(e, newValue) => setActiveTab(newValue)}
        sx={{ marginBottom: 2 }}
      >
        <Tab label="Employee" sx={{ textTransform: "none" }} />
        <Tab label="Vendor" sx={{ textTransform: "none" }} />
      </Tabs>

      {/* Employee Tab */}
      {activeTab === 0 && (
        <Box>
          <Box display="flex" gap={2} my={2}>
            <Form>
              <Row>
                <Col md={4}>
                  <Form.Group controlId="">
                    <Form.Label className="">Business Group</Form.Label>

                    <Dropdown
                      id="businessGroupId"
                      placeholder="Select Business Group"
                      options={[
                        { key: "", text: "Select Business Group" },
                        ...businessGroupOptions,
                      ]}
                      selectedKey={formValues.businessGroupId || ""} // Set value to the form value
                      onChange={handleInputChange}
                      styles={{ dropdown: { width: "250px" } }}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group controlId="">
                    <Form.Label className="">Organization Unit</Form.Label>
                    <Dropdown
                      id="organizationUnitId"
                      placeholder="Select Organization Unit"
                      options={[
                        { key: "", text: "Select Organization Unit" },
                        ...organizationUnitOptions,
                      ]}
                      selectedKey={formValues.organizationUnitId || ""}
                      onChange={handleInputChange}
                      styles={{ dropdown: { width: "250px" } }}
                      disabled={!selectedBusinessGroup}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group controlId="">
                    <Form.Label className="">Role</Form.Label>
                    <Dropdown
                      id="roleId"
                      placeholder="Select Role"
                      options={[
                        { key: "", text: "Select Role" },
                        ...roleOptions,
                      ]}
                      selectedKey={formValues.roleId || ""}
                      onChange={handleInputChange}
                      styles={{ dropdown: { width: "250px" } }}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#f0f0f0",
              padding: 2,
              marginBottom: 2,
            }}
          >
            <Typography>Watch List Configuration</Typography>
            <Typography>
              Initiative Title:<b>{initiativeTitle || "N/A"}</b>
            </Typography>
          </Box>
          <Box sx={{ textAlign: "right", marginTop: 2, maginBottom: 2 }}>
            <DefaultButton
              text="Save"
              primary
              class="mb-3"
              onClick={handleEmployeeSave}
            >
              Save
            </DefaultButton>
          </Box>

          <Table striped bordered hover style={{ marginTop: 7 }}>
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {auditors?.length > 0 ? (
                auditors.map((auditor, index) => (
                  <tr key={auditor.employeeID}>
                    <td className="vertical_center">
                      {auditor.employeeName || "N/A"}
                    </td>
                    <td>
                      {/* <Checkbox
                        className=""
                        checked={selectedAuditors.some((a) => a.employeeID === auditor.employeeID)}
                        onChange={() => handleCheckboxChange(auditor)}
                      /> */}
                      {/* <Checkbox
                        checked={auditor.isSelected === 1}
                        disabled={auditor.isDisabled === 1}
                        onChange={() => handleCheckboxChange(auditor)}
                      /> */}
                       <Checkbox
                          checked={selectedAuditors.includes(auditor.employeeID)}
                          // checked={auditor.isSelected === 1}
                          onChange={(event) => handleCheckboxChange(event, auditor)}
                          disabled={auditor.isDisabled === 1}
                        />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center" }}>
                    There are no items to show in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Box>
      )}
      {/* Vendor Tab */}
      {activeTab === 1 && (
        <Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#f0f0f0",
              padding: 2,
              marginBottom: 2,
            }}
          >
            <Typography>Watch List Configuration</Typography>
            <Typography>
              Initiative Title:<b>{initiativeTitle || "N/A"}</b>
            </Typography>
          </Box>
          <Box sx={{ textAlign: "right", marginTop: 2, maginBottom: 2 }}>
            <DefaultButton text="Save" sx={{ marginTop: 2 }} primary onClick={handleVendorSave}>
              Save
            </DefaultButton>
          </Box>

          <Table striped bordered hover style={{ marginTop: 7 }}>
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {vendorList?.length > 0 ? (
                vendorList.map((vendor, index) => (
                  <tr key={vendor.employeeID}>
                    <td className="vertical_center">
                      {vendor.vendor || "N/A"}
                    </td>
                    <td>
                      {/* <Checkbox
                        className=""
                        checked={selectedAuditors.some((a) => a.employeeID === vendor.employeeID)}
                        onChange={() => handleCheckboxChange(vendor)}
                      /> */}
                      {/* <Checkbox
                        checked={vendor.isSelected === 1}
                        disabled={vendor.isDisabled === 1}
                        onChange={() => handleCheckboxChange(vendor)}
                      /> */}
                      <Checkbox
                        checked={selectedVendors.includes(vendor.employeeID)}
                        onChange={(event) => handleVendorCheckboxChange(event, vendor)}
                        disabled={vendor.isDisabled === 1}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center" }}>
                    There are no items to show in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Box>
      )}
    </Drawer>
  );
};

export default WatchListDrawer;

