import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ProjectGroupConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import Config_ProjectHistoryTable from "app/hooks/CRUD/Config_ProjectHistoryTable";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg"; // Assuming you have a red search icon for active filters
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Gauri for Role Access on 01 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const ProjectGroup = () => {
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

  // Added by Gauri for Role Access on 01 Sep 2025
  const tagId = tagMappings["Project Group"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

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

  const handleEdit = (row) => {
    // setSelectedRow(row);
    console.log("Editing row:", row);
    console.log("Project Group ID for history:", row.projectGroupID);
    setSelectedRow({
      ...row,
      // projectType: row.description, // map details to projectType field
    });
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

    // Debug: Log the itemToDelete to see available properties
    console.log("Item to delete:", itemToDelete);
    console.log("Available properties:", Object.keys(itemToDelete));

    try {
      // Check for different possible ID property names (same as in handleSave)
      const projectGroupId = itemToDelete?.projectGroupID ||
        itemToDelete?.ProjectGroupId ||
        itemToDelete?.projectGroupId ||
        itemToDelete?.ProjectGroupID ||
        itemToDelete?.id ||
        itemToDelete?.Id ||
        itemToDelete?.ID;

      console.log("Found Project Group ID for delete:", projectGroupId);

      if (!projectGroupId) {
        toast.error('Unable to find Project Group ID for deletion');
        return;
      }

      const params = {
        ProjectGroupId: projectGroupId,  // Changed from projectTypeID to ProjectGroupId
        UserName: userName,
      };

      console.log("Delete params:", params);

      const response = await AxiosInstance1.delete(config.api.delete, { params });

      // Check if the response indicates success
      if (response && response.data) {
        // Check for the specific "in use" message in the response
        const resultMessage = response.data?.data?.ResultEntity?.[0]?.result;

        if (resultMessage && resultMessage.includes("is in use, cannot be deleted")) {
          // Show the specific error message from API
          toast.error(resultMessage);
          setShowDeleteModal(false);
          setItemToDelete(null);
        } else if (response.status === 200 || response.status === 204) {
          // Success case
          toast.success('Project Group deleted successfully.');
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadProjectGroups(); // Refresh the list
        } else {
          toast.error('Failed to delete record');
        }
      } else {
        toast.error('Failed to delete record');
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      console.error("Error response:", error.response);

      // More detailed error handling
      if (error.response) {
        console.error("Error response data:", error.response.data);

        // Check if the error response contains the "in use" message
        const resultMessage = error.response.data?.data?.ResultEntity?.[0]?.result;
        if (resultMessage && resultMessage.includes("is in use, cannot be deleted")) {
          toast.error(resultMessage);
          setShowDeleteModal(false);
          setItemToDelete(null);
        } else {
          toast.error(`Delete Error: ${error.response.status} - ${error.response.data?.title || 'Validation error'}`);
        }
      } else {
        toast.error('Error deleting record');
      }
    } finally {
      setLoading(false);
    }
  };
  const loadProjectGroups = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNumber: page, UserName: userName, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });

      const projectGroupData = res.data?.data?.ProjectGroupEntity || [];

      // DEBUG: Log the raw API response to see the actual structure
      console.log("Raw API Response:", projectGroupData);
      if (projectGroupData.length > 0) {
        console.log("First item structure:", projectGroupData[0]);
        console.log("Available properties:", Object.keys(projectGroupData[0]));
      }

      const mapped = projectGroupData.map(item => {
        // DEBUG: Log each item to see what we're mapping
        console.log("Mapping item:", item);

        return {
          // Try different possible property names from API
          projectGroupName: item.projectGroupName || item.ProjectGroupName || item.name || item.Name,
          projectGroupCode: item.projectGroupCode || item.ProjectGroupCode || item.code || item.Code,
          // action: ( 
          //   <>
          //     <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
          //     <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
          //   </>
          // ),
          action: (
            <>
              <Tooltip title="Edit">
                <IconButton size="small" onClick={() => handleEdit(item)}>
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              {/* Added by Gauri for Role Access on 01 Sep 2025 */}
              {canDelete && (
                <Tooltip title={"Delete"}>
                  <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
                  {/* <span>
                  <IconButton
                    size="small"
                    onClick={() => item.deleteFlag === 1 && handleDelete(item)}
                    disabled={item.deleteFlag === 0}
                    style={{ cursor: item.deleteFlag === 0 ? "not-allowed" : "pointer" }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </span> */}
                </Tooltip>
              )}
            </>
          ),
          ...item,  // Spread all original properties
        };
      });

      // DEBUG: Log the mapped data
      console.log("Mapped data:", mapped);
      setData(mapped);

      const pageInfo = res.data?.data?.PaginationEntity?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5,
      });

    } catch (error) {
      console.error("Error loading project groups", error);
      setData([]);
    }
  };
  const handleSave = async (formData) => {
    // Validation: Check if required fields are empty

    if (!formData.projectGroupCode || formData.projectGroupCode.trim() === '') {
      toast.error('Project Group Code should not be left blank');
      return;
    }
    if (!formData.projectGroupName || formData.projectGroupName.trim() === '') {
      toast.error('Project Group should not be left blank');
      return;
    }

    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);

    try {
      let response;

      // Check for different possible ID property names
      const projectGroupId = selectedRow?.projectGroupID ||
        selectedRow?.ProjectGroupId ||
        selectedRow?.projectGroupId ||
        selectedRow?.ProjectGroupID ||
        selectedRow?.id ||
        selectedRow?.Id ||
        selectedRow?.ID;

      console.log("Found Project Group ID:", projectGroupId);

      if (selectedRow && projectGroupId) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          ProjectGroupId: projectGroupId,                   // Use the found ID
          ProjectGroupName: formData.projectGroupName,
          ProjectGroupCode: formData.projectGroupCode,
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
          ProjectGroupName: formData.projectGroupName,
          ProjectGroupCode: formData.projectGroupCode,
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
        const resultMessage = response.data?.data?.Result?.[0]?.result ||
          response.data?.data?.ResultEntity?.[0]?.result;

        if (resultMessage && resultMessage.includes("already exists")) {
          if (resultMessage.includes("Project Group Code")) {
            toast.error("Project Group Code already exists.");
          } else if (resultMessage.includes("Project Group")) {
            toast.error("Project Group already exists.");
          } else {
            toast.error(resultMessage); // show generic "already exists" message
          }
        } else {
          toast.success(selectedRow ? 'Project Group Updated Successfully' : 'Project Group Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadProjectGroups();
        }
      } else {
        console.log("Unexpected response status:", response?.status);
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      console.error("Error response:", error.response);
      console.error("Error message:", error.message);

      // More detailed error handling
      if (error.response) {
        console.error("Error response data:", error.response.data);
        toast.error(`Server Error: ${error.response.status} - ${error.response.data?.title || 'Validation error'}`);
      } else if (error.request) {
        toast.error('Network Error: No response from server');
      } else {
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };
  // useEffect(() => {
  //   loadProjectGroups();
  // }, [currentPage]);

  useEffect(() => {
    if (getViewOptions) {
      loadProjectGroups();
    }
    // eslint-disable-next-line
  }, [currentPage, getViewOptions]);

  return (
    <div className="p-3">
      {/* Added by Gauri for Role Access on 01 Sep 2025 */}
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
                {/* Added by Gauri for Role Access on 01 Sep 2025 */}
                {canAdd && (
                <PrimaryButton color="primary" onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
                  Add
                </PrimaryButton>
                )}
              </div>
            </Box>
            {/* Filter Section Start here */}
            {showSearchForm && (
              <ConfigSearchAdvanceForm
                fields={[
                  { name: "projectGroupName", label: "Project Group", placeholder: "Enter Project Group" },
                  { name: "projectGroupCode", label: "Project Group Code", placeholder: "Enter Project Group Code" }
                ]}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setSearchFilters(filters);
                  // setShowSearchForm(false);
                  setCurrentPage(1); // Reset to first page when filter is applied
                  loadProjectGroups(1, filters); // pass filters to API
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1); // Reset to first page when filter is applied
                  loadProjectGroups(1, {});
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
            <DrawerForm
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              // title={selectedRow ? "Edit Type Name" : "Add Type Name"}
              title={
                <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: 16 }}>
                    Project Group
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
                      name: "projectGroupCode",
                      //  label: "Project Group Code", 
                      label: (
                        <span>
                          Project Group Code <span style={{ color: "red" }}>*</span>
                        </span>
                      ),
                      placeholder: "Enter Project Group Code",
                      maxLength: 50,
                      onInput: (e) => {
                        if (e.target.value.length > 50) {
                          e.target.value = e.target.value.slice(0, 50);
                        }
                      }
                    },
                    {
                      name: "projectGroupName",
                      //  label: "Project Group",
                      label: (
                        <span>
                          Project Group <span style={{ color: "red" }}>*</span>
                        </span>
                      ), placeholder: "Enter Project Group",
                      maxLength: 70,
                      onInput: (e) => {
                        if (e.target.value.length > 70) {
                          e.target.value = e.target.value.slice(0, 70);
                        }
                      }
                    },
                  ]}
                  initialValues={{
                    projectGroupName: selectedRow?.projectGroupName || '',  // API's description field
                    projectGroupCode: selectedRow?.projectGroupCode || '',         // API's details field  
                    projectGroupID: selectedRow?.projectGroupID
                  }}
                  onSubmit={handleSave}
                  loading={loading}
                  submitLabel="Save"
                  isEdit={!!selectedRow}    // Added by Gauri for Role Access on 01 Sep 2025
                  canAdd={canAdd}       // Added by Gauri for Role Access on 01 Sep 2025
                  canEdit={canEdit}     // Added by Gauri for Role Access on 01 Sep 2025
                />
              }
              historyContent={
                selectedRow ? (
                  <>
                    {console.log('Rendering history content with:', {
                      selectedRow,
                      projectGroupID: selectedRow?.projectGroupID,
                      auditType: 'Group'
                    })}
                    <Config_ProjectHistoryTable
                      auditType='Group'
                      refId={selectedRow?.projectGroupID || selectedRow?.ProjectGroupId || selectedRow?.projectGroupId || selectedRow?.ProjectGroupID || selectedRow?.id || selectedRow?.Id || selectedRow?.ID}
                    />
                  </>
                ) : null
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

export default ProjectGroup;