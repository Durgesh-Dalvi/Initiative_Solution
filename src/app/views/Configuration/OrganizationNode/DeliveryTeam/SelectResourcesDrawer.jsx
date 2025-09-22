import React, { useState, useEffect } from 'react';
import { Dialog, DialogFooter, DialogType, Dropdown, Label, PrimaryButton, Stack } from '@fluentui/react';
import { Box, Checkbox, Drawer, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import { Table } from 'react-bootstrap';
import { toast } from "react-toastify";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SelectResourcesDrawer = ({ open, onClose, DU_ID, setRefresh, canEdit }) => {
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.userName;

  const initialState = {
    DeliveryUnitID: null,
    DeliveryUnitCode: "",
    DeliveryUnitName: "",
    createdBy: employeeName,
    modifiedBy: employeeName,
  };

  const [formValues, setFormValues] = useState(initialState);
  const [allResourcesData, setAllResourcesData] = useState([]); // Store all records
  const [ResourcesData, setResourcesData] = useState([]); // Filtered records for display
  const [currentPage, setCurrentPage] = useState(1);
  const [DU_DeleteID, setDU_DeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");  // track selected role
  const [selectedDeliveryTeam, setSelectedDeliveryTeam] = useState(""); // track selected delivery team
  const [selectedRoleIds, setSelectedRoleIds] = useState([]);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  const fetchResourcesData = async (pageNumber = 1) => {
    try {
      // Load all records initially without role filter
      console.log("Fetching all resources for GroupID:", DU_ID);
      console.log("Selected Delivery Team for FilterGroupID:", selectedDeliveryTeam);

      // Build URL with FilterGroupID parameter if delivery team is selected
      let url = `/api/OrganizationMasters/GetMiddleLevelResources_DTResources?GroupID=${DU_ID}&PageNO=${pageNumber}&PageSize=${itemsPerPage}`;
      
      // Add FilterGroupID parameter if a delivery team is selected
      if (selectedDeliveryTeam && selectedDeliveryTeam !== "") {
        url += `&FilterGroupID=${selectedDeliveryTeam}`;
        console.log("Added FilterGroupID parameter:", selectedDeliveryTeam);
      }
      
      console.log("Final API URL:", url);
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const ResList = result?.data || [];
      console.log("Setting allResourcesData:", ResList);
      setAllResourcesData(ResList);
      
      // Apply filters to the loaded data
      applyFilters(ResList, selectedRole, selectedDeliveryTeam);

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      console.log("Setting totalCount:", totalCountFromAPI);
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  // Function to apply filters to data (role only - delivery team filtering is now server-side)
  const applyFilters = (data, roleFilter, deliveryTeamFilter) => {
    let filteredData = [...data];
    
    // Apply role filter (client-side)
    if (roleFilter && roleFilter !== "") {
      const selectedRoleOption = roleOptions.find(option => option.key === roleFilter);
      const roleName = selectedRoleOption ? selectedRoleOption.text : "";
      
      console.log("Filtering by role:", roleName, "RoleID:", roleFilter);
      
      filteredData = filteredData.filter(record => 
        record.roleDescription && record.roleDescription.toLowerCase() === roleName.toLowerCase()
      );
    }
    
    // Note: Delivery team filtering is now handled server-side via FilterGroupID parameter
    // No need for client-side delivery team filtering anymore
    
    console.log("Final filtered data:", filteredData);
    setResourcesData(filteredData);
  };

  useEffect(() => {
    // Always fetch data initially and when delivery team changes
    fetchResourcesData(currentPage);
  }, [currentPage, itemsPerPage, selectedDeliveryTeam]);

  // Apply role filter when selectedRole changes (delivery team filtering is now server-side)
  useEffect(() => {
    if (allResourcesData.length > 0) {
      applyFilters(allResourcesData, selectedRole, selectedDeliveryTeam);
      // Reset to first page when role filter changes
      if (selectedRole) {
        setCurrentPage(1);
      }
    }
  }, [selectedRole, allResourcesData]);

  // Handlers for dropdown changes
  const handleFieldChange = (event, option) => {
    console.log("Role dropdown changed:", option);
    console.log("Selected role key:", option?.key);
    console.log("Selected role text:", option?.text);
    setSelectedRole(option?.key || "");
  };

  const handleDeliveryTeamChange = (event, option) => {
    console.log("Delivery Team dropdown changed:", option);
    console.log("Selected delivery team key:", option?.key);
    console.log("Selected delivery team text:", option?.text);
    setSelectedDeliveryTeam(option?.key || "");
  };

  // Implement client-side pagination for filtered data
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = ResourcesData.slice(startIndex, endIndex);
  const totalPages = Math.ceil(ResourcesData.length / itemsPerPage);
  
  console.log("Rendering with paginatedData:", paginatedData);
  console.log("ResourcesData length:", ResourcesData.length);
  console.log("Current page:", currentPage, "Total pages:", totalPages);

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    setFormValues((prevValues) => ({
      ...prevValues,
      [fieldId]: value
    }));
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prevPage) => prevPage - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(ResourcesData.length / itemsPerPage);
    if (currentPage < totalPages) {
      setCurrentPage((prevPage) => prevPage + 1);
    }
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const OU_Params = {
        userID: employeeId,
        FieldName: "delivery_team"
      };

      const OU_Url = `/api/InitiativeDetail/GetDropDownDetails`;
      const OrgUnitResponse = await AxiosInstance1.get(OU_Url, { params: OU_Params });

      const OrgUnitData = OrgUnitResponse.data;
      setOrganizationUnitOptions([
        { key: "", text: "Select Delivery Team" }, // default option
        ...OrgUnitData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      ]);

      const roleParams = {
        userID: employeeId,
        FieldName: "mdl_lev_res_role"
      };

      const roleUrl = `/api/InitiativeDetail/GetDropDownDetails`;
      const RoleResponse = await AxiosInstance1.get(roleUrl, { params: roleParams });

      const roleData = RoleResponse.data;
      const mappedRoleOptions = [
        { key: "", text: "Select Role" },
        ...roleData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      ];
      console.log("Role options loaded:", mappedRoleOptions);
      setRoleOptions(mappedRoleOptions);
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  const handleSaveResources = async () => {
    if (selectedRoleIds.length === 0) {
      toast.error("Please select at least one resource");
      return;
    }

    try {
      const employeeIDList = selectedRoleIds.join(",");
      const url = `/api/OrganizationMasters/PostResourcesDT?EmployeeIDList=${employeeIDList}&GroupID=${DU_ID}`;
      const response = await AxiosInstance1.post(url);

      if (response.status === 200) {
        toast.success("Resources Saved Successfully!");
        setRefresh((prev) => !prev);
        onClose(); // close drawer after save
      } else {
        toast.error("Failed to save resources.");
      }
    } catch (error) {
      console.error("Save resources error:", error);
      toast.error("An error occurred while saving resources.");
    }
  };

  // Delete function for Delivery Unit
  const handleOU_Delete = async (DelUnitID) => {
    try {
      const url = `/api/OrganizationMasters/DeleteDeliveryUnit?DeliveryUnitID=${DelUnitID}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200) {
        toast.success("Delivery Unit Deleted Successfully!");
        setShowDeleteModal(false);
        fetchResourcesData(); // refresh list
      } else {
        toast.error("Failed to delete Delivery Unit.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting Delivery Unit.");
    }
  };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };

  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: "60vw", padding: 2 }}>
        {/* Header */}

 <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
            Select Resources For Delivery Team
            </Typography>
            <Tooltip title="Close">
              <IconButton
                onClick={() => onClose()}
                sx={{ position: "absolute", top: 8, right: 8 }}
              >
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        <Box display="flex" justifyContent="flex-end" gap={1} mt={1}>
          {/* Added by Gauri for Role Access on 02 Sep 2025 */}
          {canEdit && (
            <PrimaryButton text="Save" onClick={handleSaveResources} />
          )}
        </Box>

        <Stack tokens={{ childrenGap: 15 }}>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="UnitCode">
                Delivery Team 
              </Label>
              <Dropdown
                placeholder="Select Delivery Team"
                options={organizationUnitOptions}
                selectedKey={selectedDeliveryTeam}
                onChange={handleDeliveryTeamChange}
                styles={stackItemStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="role">
                Role 
              </Label>
              <Dropdown
                placeholder="Show All"
                options={roleOptions}
                selectedKey={selectedRole}
                // onChange={handleInputChange}
                onChange={handleFieldChange}
                styles={stackItemStyle}
              />
            </Stack.Item>
          </Stack>
        </Stack>

        {/* Table */}
        <Paper elevation={1}>
          <Table hover style={{ marginTop: "10px" }}>
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Role</th>
                <th>Email ID</th>
                <th className="text-center">Select</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr
                    key={row.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                    }}
                  >
                    <td>{row.employeeName}</td>
                    <td>{row.roleDescription}</td>
                    <td>{row.emailID}</td>
                    <td className="text-center">
                      <Checkbox
                        checked={selectedRoleIds.includes(row.employeeID)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedRoleIds((prev) => [...prev, row.employeeID]);
                          } else {
                            setSelectedRoleIds((prev) => prev.filter((id) => id !== row.employeeID));
                          }
                        }}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">
                    No resources found for the selected role.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Paper>

        {/* Pagination controls - only show if there are multiple pages */}
        {totalPages > 1 && (
          <Box
            sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}
          >
            <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
              <ArrowBackIcon />
            </IconButton>
            <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
              Page {currentPage} 
            </Typography>
            <IconButton
              onClick={handleNextPage}
              disabled={currentPage >= totalPages}
            >
              <ArrowForwardIcon />
            </IconButton>
          </Box>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog
          hidden={!showDeleteModal}
          onDismiss={() => setShowDeleteModal(false)}
          dialogContentProps={{
            type: DialogType.normal,
            title: "Confirm Delete",
            subText: "Are you sure you want to delete this record?",
          }}
        >
          <DialogFooter>
            <PrimaryButton
              onClick={() => handleOU_Delete(DU_DeleteID)}
              text="Yes"
            />
            <PrimaryButton
              onClick={() => setShowDeleteModal(false)}
              text="No"
            />
          </DialogFooter>
        </Dialog>
      </Box>
    </Drawer>
  );
};

export default SelectResourcesDrawer