import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './DeliveryTeamConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DeliveryTeamDrawerForm from './DeliveryTeamDrawerForm';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import Config_OrganizationHistoryTable from "app/hooks/CRUD/Config_OrganizationHistoryTable";
// import Config_DeliveryTeamHistoryTable from "app/hooks/CRUD/Config_DeliveryTeamHistoryTable";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg"; // Assuming you have a red search icon for active filters
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
import Table from 'react-bootstrap/Table';
// Added by Madhuri.K for Role Access on 03 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
import MiddleLevelResTab from './MiddleLevelResTab';
const DeliveryTeam = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
  // For Filter Section 
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deliveryTeamHeadOptions, setDeliveryTeamHeadOptions] = useState([]);
  // Added by Madhuri.K for Role Access on 03 Sep 2025
  const tagId = tagMappings["Delivery Team"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Added by Gauri for Role Access on 05 Sep 2025
  const MidLevelResPermission = getViewOptions?.[1] || {};

  // Function to check if any filters are currently applied
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  // For Pagination Previous and next Arrow
  const handlePreviousPage = () => {
    const newPage = Math.max(currentPage - 1, 1);
    setCurrentPage(newPage);
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
  };


  const handleEdit = async (row) => {
    console.log("handleEdit called with row:", row);

    // Ensure dropdown options are loaded before opening the form
    if (deliveryTeamHeadOptions.length === 0) {
      console.log("Loading delivery team head options before opening form...");
      await loadDeliveryTeamHeadOptions();
    }

    // Ensure the current record's head exists in options (in case API doesn't return it)
    if (row?.resourceHeadID && row?.resourceHeadName) {
      const exists = (deliveryTeamHeadOptions || []).some(opt => String(opt.key) === String(row.resourceHeadID));
      if (!exists) {
        setDeliveryTeamHeadOptions(prev => ([
          ...prev,
          { key: String(row.resourceHeadID), text: row.resourceHeadName }
        ]));
      }
    }

    const selectedRowData = {
      ...row,
      groupCode: row.groupCode,
      groupName: row.groupName,
      deliveryTeamHead: row.resourceHeadID, // Map resourceHeadID to deliveryTeamHead for dropdown
      resourceHeadID: row.resourceHeadID,
      resourceHeadName: row.resourceHeadName,
    };
    console.log("Setting selectedRow to:", selectedRowData);
    console.log("Available delivery team head options:", deliveryTeamHeadOptions);
    setSelectedRow(selectedRowData);
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";

    try {
      const params = {
        GroupID: itemToDelete.groupID,
        UserName: userName,
      };

      const response = await AxiosInstance1.delete(config.api.delete, { params });

      if (response && (response.status === 200 || response.status === 204)) {
        toast.success('Delivery Team deleted successfully.');
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadDeliveryTeams(); // Refresh the list
      } else {
        toast.error('Failed to delete record');
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error('Error deleting record');
    } finally {
      setLoading(false);
    }
  };
  // Filter section Added By Madhuri.K
  const loadDeliveryTeams = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = {
        GroupID: filters.GroupID || '',
        // GroupName: filters.GroupName || '',
        // GroupCode: filters.GroupCode || '',
        PageNO: page,
        PageSize: 5,
        DeliveryUnitID: filters.DeliveryUnitID || '',
        // ResourceHeadID: filters.ResourceHeadID || '',
        UserName: userName,
        ...filters
      };
      const res = await AxiosInstance1.get(config.api.list, { params });
      // const res = await AxiosInstance1.get(config.api.list, {
      //   params: { PageNO: page, UserName: userName, ...filters }
      // });

      const deliveryTeams = res.data?.data || [];
      const mapped = deliveryTeams.map(item => ({
        GroupName: item.groupName,
        GroupCode: item.groupCode,
        resourceHeadID: item.resourceHeadID,
        resourceHeadName: item.resourceHeadName,
        action: (
          <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            </Tooltip>
            {/* <Tooltip title="Delete">
            <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
            </Tooltip> */}
          </>
        ),
        ...item,
      }));
      setData(mapped);

      const pageInfo = res.data?.pagination?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

      // Update dropdown options to include current list data
      setTimeout(() => {
        updateDeliveryTeamHeadOptions();
      }, 100);

    } catch (error) {
      console.error("Error loading priorities", error);
      setData([]);
    }
  };


  // Load Delivery Team Head dropdown options
  const loadDeliveryTeamHeadOptions = async () => {
    try {
      console.log("Loading delivery team head options...");
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;

      const res = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: {
          userID: userID,
          FieldName: 'business_grp_mngrs'
        }
      });

      const list = res.data?.data?.listInitiativeDetailDropDownEntity || [];
      console.log("Raw delivery team head options from API:", list);

      const mapped = list.map(item => ({
        key: String(item.id),
        text: item.name
      }));

      console.log("Mapped delivery team head options:", mapped);
      setDeliveryTeamHeadOptions(mapped);
    } catch (error) {
      console.error('Error loading Delivery Team Head options:', error);
      setDeliveryTeamHeadOptions([]);
    }
  };

  // Update dropdown options to include current list data for proper selection
  const updateDeliveryTeamHeadOptions = () => {
    if (data.length > 0) {
      const currentOptions = [...deliveryTeamHeadOptions];
      const existingIds = currentOptions.map(option => String(option.key));

      // Add any missing options from current list data
      data.forEach(item => {
        if (item.resourceHeadID && !existingIds.includes(String(item.resourceHeadID))) {
          currentOptions.push({
            key: String(item.resourceHeadID),
            text: item.resourceHeadName
          });
        }
      });

      setDeliveryTeamHeadOptions(currentOptions);
    }
  };

  const handleSave = async (formData) => {
    // Validation: Check if DeliveryTeam is empty
    if (!formData.groupCode || formData.groupCode.trim() === '') {
      toast.error('Delivery Team Code should not be left blank');
      return; // Stop execution if validation fails
    }
    if (!formData.groupName || formData.groupName.trim() === '') {
      toast.error('Delivery Team should not be left blank');
      return; // Stop execution if validation fails
    }
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);

    try {
      let response;
      if (selectedRow && selectedRow.groupID) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          GroupID: selectedRow.groupID,
          GroupName: formData.groupName,
          GroupCode: formData.groupCode,
          ResourceHeadID: formData.deliveryTeamHead,
          UserName: userName,
        };
        console.log("PUT params for edit:", params);
        response = await AxiosInstance1.put(config.api.edit, null, {
          params: params
        });
        console.log("PUT response:", response);
      } else {
        // Add - Use POST endpoint with query parameters
        const params = {
          GroupName: formData.groupName,
          GroupCode: formData.groupCode,
          ResourceHeadID: formData.deliveryTeamHead,
          DeliveryUnitID: formData.deliveryUnit || '',
          UserName: userName,
        };
        console.log("POST params for add:", params);
        response = await AxiosInstance1.post(config.api.add, null, {
          params: params
        });
        console.log("POST response:", response);
      }

      // Handle response - Check for successful response
      console.log("Full response object:", response);
      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;

        if (resultMessage && resultMessage.includes("already exists")) {
          toast.error("Delivery Team already exists.");
        } else {
          toast.success(selectedRow ? 'Delivery Team Updated Successfully' : 'Delivery Team Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadDeliveryTeams();
        }
      }
      else {
        console.log("Unexpected response status:", response?.status);
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      console.error("Error response:", error.response);
      console.error("Error message:", error.message);

      // More detailed error handling
      if (error.response) {
        // Server responded with error status
        console.error("Error response data:", error.response.data);
        toast.error(`Server Error: ${error.response.status} - ${error.response.data?.title || 'Validation error'}`);
      } else if (error.request) {
        // Request was made but no response received
        toast.error('Network Error: No response from server');
      } else {
        // Something else happened
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeliveryTeams();
    loadDeliveryTeamHeadOptions();
  }, [currentPage]);

  useEffect(() => {
    if (getViewOptions) {
      loadDeliveryTeams();
      loadDeliveryTeamHeadOptions(); // Load dropdown options when getViewOptions is available
    }
  }, [currentPage, getViewOptions]);
  return (
    <div className="p-3">
      {/* Added by Madhuri.K for Role Access on 03 Sep 2025 */}
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="container mt-2">
            {/* <h4>{config.title}</h4> */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <div><Typography variant="h4">{config.title}</Typography></div>
              {/* Show SearchIcon when no filters are applied, SearchRedIcon when filters are active */}
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                {!hasActiveFilters() ? (
                  <Tooltip title="Search">
                    <img
                      src={SearchIcon}
                      alt="Search"
                      onClick={() => setShowSearchForm(prev => !prev)}
                      style={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                ) : (
                  <Tooltip title="Applied Filter">
                    <img
                      src={SearchRedIcon}
                      alt="Active Search"
                      onClick={() => setShowSearchForm(prev => !prev)}
                      style={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                )}
              </div>
            </Box>
            {/* Filter Section Start here */}
            {showSearchForm && (
              <ConfigSearchAdvanceForm
                fields={[
                  { name: "groupCode", label: "Delivery Team Code", placeholder: "Enter Delivery Team Code" },
                  // { name: "deliveryTeam", label: "Delivery Team", placeholder: "Enter Delivery Team" },
                  { name: "groupName", label: "Delivery Team Name", placeholder: "Enter Delivery Team Name" },
                  { name: "resourceHeadID", label: "Delivery Team Head", type: "dropdown", placeholder: "Select Delivery Team Head", options: deliveryTeamHeadOptions }
                ]}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setSearchFilters(filters);
                  // setShowSearchForm(false);
                  setCurrentPage(1); // Reset to first page when filter is applied
                  loadDeliveryTeams(1, filters); // pass filters to API
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1); // Reset to first page when filter is applied
                  loadDeliveryTeams(1, {});
                }}
                onClose={() => setShowSearchForm(false)}
              />
            )}
            {/* Filter Section Start here */}
            {/* Table Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
            {getViewOptions && (
              <ConfigCrudTable columns={config.tableColumns} data={data} />
            )}
            {/* Table Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
            {/* DrawerForm Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
            <DeliveryTeamDrawerForm
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              MidLevelResPermission={MidLevelResPermission}
              // title={selectedRow ? "Edit DeliveryTeam" : "Add DeliveryTeam"}
              title={
                <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: 16 }}>
                    Delivery Team Details
                  </Typography>
                  <Tooltip title="Close">
                    <IconButton
                      onClick={() => setDrawerOpen(false)}
                      sx={{ position: "absolute", top: 8, right: 8 }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              }
              detailsContent={

                <DetailsContentForm
                  fields={[
                    {
                      name: "groupCode",
                      label: (
                        <span>
                          Delivery Team Code <span style={{ color: "red" }}>*</span>
                        </span>
                      ),
                      placeholder: "Enter Delivery Team Code",
                      maxLength: 50,
                      disabled: !!selectedRow,   // 🔹 Disable only on edit
                      onInput: (e) => {
                        if (e.target.value.length > 50) {
                          e.target.value = e.target.value.slice(0, 50);
                        }
                      }
                    },
                    {
                      name: "groupName",
                      label: (
                        <span>
                          Delivery Team <span style={{ color: "red" }}>*</span>
                        </span>
                      ),
                      placeholder: "Enter Delivery Team",
                      maxLength: 50,
                      onInput: (e) => {
                        if (e.target.value.length > 50) {
                          e.target.value = e.target.value.slice(0, 50);
                        }
                      }
                    },
                    {
                      name: "deliveryTeamHead",
                      label: "Delivery Team Head",
                      type: "dropdown",
                      placeholder: "Select Delivery Team Head",
                      options: deliveryTeamHeadOptions,
                    }
                  ]}
                  initialValues={{
                    groupCode: selectedRow?.groupCode || '',
                    groupName: selectedRow?.groupName || '',
                    deliveryTeamHead: selectedRow?.resourceHeadID ? String(selectedRow.resourceHeadID) : undefined,
                    groupID: selectedRow?.groupID
                  }}
                  onSubmit={handleSave}
                  loading={loading}
                  submitLabel="Save"
                  isEdit={!!selectedRow}
                  canAdd={canAdd}
                  canEdit={canEdit}
                  columns={2}
                  key={`dt-form-${selectedRow?.resourceHeadID ?? 'add'}`}
                />

              }
              historyContent={
                selectedRow ? (
                  <Config_OrganizationHistoryTable
                    auditType="DeliveryTeam"
                    refId={selectedRow?.groupID}
                  />
                ) : null
              }
              middleLevelResourcesContent={
                selectedRow?.groupID ? (
                  <MiddleLevelResTab
                    DU_ID={selectedRow.groupID}
                    MidLevelResPermission={MidLevelResPermission}
                  />
                ) : (
                  <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
                    Please select a delivery team to view middle level resources.
                  </div>
                )
              }
            />
            {/* DrawerForm Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
            {/* Pagination Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
            <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
              <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>Page {currentPage}</Typography>
              <IconButton
                onClick={handleNextPage}
                disabled={currentPage >= pagination.totalPages}
              >
                <ArrowForwardIcon />
              </IconButton>
            </Box>
            {/* Pagination Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
            {/* Delete Confirmation Dialog start here */}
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
                <PrimaryButton text="Yes" onClick={confirmDelete} />
                <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
              </DialogFooter>
            </Dialog>
            {/* DeleteConfirmation Dialog End here */}

          </div>
        </>
      )}
    </div>
  );
};

export default DeliveryTeam;