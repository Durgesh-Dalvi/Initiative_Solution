import React, { useState, useEffect } from 'react';
import { Dialog, DialogFooter, DialogType, Dropdown, Label, PrimaryButton, Stack } from '@fluentui/react';
import { Box, Checkbox, Drawer, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import { Table } from 'react-bootstrap';
import { toast } from "react-toastify";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SelectResourcesDrawer = ({ open, onClose, OU_ID, setRefresh, canEdit }) => {
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.userName;

  const initialState = {
    DeliveryUnitID: null,
    DeliveryUnitCode: "",
    DeliveryUnitName: "",
    createdBy: employeeName,
    modifiedBy: employeeName,
  };

  const [page, setPage] = useState(1);
  const [formValues, setFormValues] = useState(initialState);
  const [ResourcesData, setResourcesData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [DU_DeleteID, setDU_DeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [selectedOU, setSelectedOU] = useState("");  // track selected OU
  const [roleOptions, setRoleOptions] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");  // track selected role
  const [selectedRoleIds, setSelectedRoleIds] = useState([]);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  const fetchResourcesData = async (pageNumber = 1) => {
    try {
      const OU_IdFilter = selectedOU || "";
      const Roleld = selectedRole || "";

      const url = `/api/OrganizationMasters/GetMiddleLevelResources_OUResources?RoleId=${Roleld}&LocationID=${OU_ID}&FilterLocationID=${OU_IdFilter}&PageNO=${pageNumber}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const ResList = result?.data || [];
      setResourcesData(ResList);

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchResourcesData(currentPage);
  }, [selectedOU, selectedRole, currentPage, itemsPerPage]);

  // Handlers for dropdown changes
  const handleOUChange = (event, option) => {
    setSelectedOU(option?.key || "");
    setCurrentPage(1);
  };

  const handleRoleChange = (event, option) => {
    setSelectedRole(option?.key || "");
    setCurrentPage(1);
  };

  const rowsPerPage = 5;
  const paginatedData = ResourcesData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prevPage) => prevPage - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    if (currentPage < totalPages) {
      setCurrentPage((prevPage) => prevPage + 1);
    }
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      // const OU_Url = `/api/InitiativeDetail/GetDropDownDetails?pIdeaID=0&userID=${employeeId}&FieldName=add_existing_ou&UniqueID=0`;
      const OU_Url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=ou_sel_res`;
      const OrgUnitResponse = await AxiosInstance1.get(OU_Url);

      const OrgUnitData = OrgUnitResponse.data;
      setOrganizationUnitOptions([
        { key: "", text: "Select Organization Unit" }, // default option
        ...OrgUnitData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      ]);

      const roleUrl = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=mdl_lev_res_role`;
      const RoleResponse = await AxiosInstance1.get(roleUrl);

      const roleData = RoleResponse.data;
      setRoleOptions([
        { key: "", text: "Select Role" },
        ...roleData.data.listInitiativeDetailDropDownEntity.map((item) => ({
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

  const handleSaveResources = async () => {
    if (selectedRoleIds.length === 0) {
      toast.error("Please select at least one resource");
      return;
    }

    try {
      const employeeIDList = selectedRoleIds.join(",");
      // const url = `/api/OrganizationMasters/PostResources?EmployeeIDList=${employeeIDList}&BusinessGroupID=${OU_ID}`;
      const url = `/api/OrganizationMasters/PostResourcesOU?EmployeeIDList=${employeeIDList}&LocationID=${OU_ID}`;
      const response = await AxiosInstance1.post(url);

      if (response.status === 200) {
        toast.success("Resources Saved Successfully");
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
        toast.success("Delivery Unit Deleted Successfully");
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
        <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
          <div className="d-flex justify-content-between align-items-center">
            <Typography variant="h6">Select Resources For Organization Unit</Typography>
            <IconButton onClick={onClose}>
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </div>
        </Box>

        <Box display="flex" justifyContent="flex-end" gap={1} mt={1}>
          {/* Added by Gauri for Role Access on 05 Sep 2025 */}
          {canEdit && (
            <PrimaryButton text="Save" onClick={handleSaveResources} />
          )}
        </Box>

        <Stack tokens={{ childrenGap: 15 }}>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="UnitCode">
                Organization Unit 
              </Label>
              <Dropdown
                placeholder="Select Organization Unit"
                options={organizationUnitOptions}
                onChange={handleOUChange}
                styles={stackItemStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="role">
                Role 
              </Label>
              <Dropdown
                placeholder="Select Role"
                options={roleOptions}
                onChange={handleRoleChange}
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
                    There are no items to show in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Paper>

        {/* Pagination controls */}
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
            disabled={currentPage * itemsPerPage >= totalCount}
          >
            <ArrowForwardIcon />
          </IconButton>
        </Box>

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