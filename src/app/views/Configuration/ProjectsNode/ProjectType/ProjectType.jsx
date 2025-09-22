import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ProjectTypeConfig';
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
const ProjectType = () => {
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
  const tagId = tagMappings["Project Type"];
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
  
    try {
      const params = {
        projectTypeID: itemToDelete.projectTypeID,
        UserName: userName,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
  
      if (response && (response.status === 200 || response.status === 204)) {
        const resultMessage = response.data?.data?.ResultEntity?.[0]?.result;
  
        if (resultMessage) {
          // If backend sends validation/error message
          if (resultMessage.toLowerCase().includes("can not be deleted")) {
            toast.error(resultMessage);
            setShowDeleteModal(false);
          } else {
            // If backend sends "Deleted Successfully" or any success
            toast.success("Project Type Deleted Successfully");
            setShowDeleteModal(false);
            setItemToDelete(null);
            await loadProjectTypes();
          }
        } else {
          // Fallback if no message returned
          toast.success("Project Type Deleted Successfully");
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadProjectTypes();
        }
      } else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error("Error deleting record");
    } finally {
      setLoading(false);
    }
  };
  
  const loadProjectTypes = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNumber: page, UserName: userName, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });
      // const res = await AxiosInstance1.get(config.api.list, {
      //   params: { PageNumber: page, UserName: userName, ...filters }
      // });
  
      const projectType = res.data?.data?.ProjectTypeEntity || [];
      const mapped = projectType.map(item => ({
        projectType: item.projectType,
        typeCode: item.typeCode,
        action: ( 
          <>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            </Tooltip>

            {/* Added by Gauri for Role Access on 01 Sep 2025 */}
            {canDelete && (
              <Tooltip title="Delete">
              <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
              </Tooltip>
            )}
          </>
        ),
        ...item,  
      }));
      setData(mapped);
  
      const pageInfo = res.data?.data?.PaginationEntity?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5,
      });
  
    } catch (error) {
      console.error("Error loading project types", error);
      setData([]);
    }
  };

  const handleSave = async (formData) => {
    // Validation: Check if Type Name is empty
    // if (!formData.projectType || formData.projectType.trim() === '' || formData.typeCode.trim() === '') {
      if (!formData.projectType || formData.projectType.trim() === '') {
    toast.error('Type Name should not be left blank');
      return; // Stop execution if validation fails
    }
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);
    
    try {
      let response;
      if (selectedRow && selectedRow.projectTypeID) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          projectTypeID: selectedRow.projectTypeID,
          projectType: formData.projectType,
          typeCode: formData.typeCode,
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
          projectType: formData.projectType,
          typeCode: formData.typeCode,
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
        const resultMessage = response.data?.data?.ResultEntity?.[0]?.result;
      
        if (resultMessage && resultMessage.toLowerCase().includes("already exists")) {
          toast.error(resultMessage); // "'Type Name' already exists."
        } else {
          // Always show our custom messages for success
          toast.success(selectedRow ? 'Project Type Updated Successfully' : 'Project Type Saved Successfully');
      
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadProjectTypes();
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
    if (getViewOptions) {
      loadProjectTypes();
    }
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
      { name: "projectType", label: "Type Name", placeholder: "Enter Type Name" },
          { name: "typeCode", label: "Type Code", placeholder: "Enter Type Code" }
    ]}
    searchFilters={searchFilters}
    onSearch={(filters) => {
      setSearchFilters(filters);
      // setShowSearchForm(false);
      setCurrentPage(1); // Reset to first page when filter is applied
      loadProjectTypes(1, filters); // pass filters to API
    }}
    onClearFilters={() => {
      setSearchFilters({});
      setCurrentPage(1); // Reset to first page when filter is applied
      loadProjectTypes(1, {});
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
            Type Name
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
                name: "projectType",
                label: (
                  <span>
                    Type Name <span style={{ color: "red" }}>*</span>
                  </span>
                ), 
                placeholder: "Enter Type Name",
                maxLength: 100,
                onInput: (e) => {
                  if (e.target.value.length > 100) {
                    e.target.value = e.target.value.slice(0, 100);
                  }
                }
              },
              { 
                name: "typeCode", 
                label: "Type Code", 
                placeholder: "Enter Type Code",
                maxLength: 20,
                onInput: (e) => {
                  if (e.target.value.length > 20) {
                    e.target.value = e.target.value.slice(0, 20);
                  }
                }
              },
            ]}
            initialValues={{
              projectType: selectedRow?.projectType || '',  // API's description field
              typeCode: selectedRow?.typeCode || '',         // API's details field  
              projectTypeID: selectedRow?.projectTypeID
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
            <Config_ProjectHistoryTable
              auditType="Type"
              refId={selectedRow?.projectTypeID}
            />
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

export default ProjectType;