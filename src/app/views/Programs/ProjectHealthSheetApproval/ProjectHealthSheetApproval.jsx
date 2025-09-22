import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ProjectHealthSheetApprovalConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import { PrimaryButton, Dropdown } from "@fluentui/react";
import { toast } from 'react-toastify';
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
// import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import ProjectNode_History from "app/hooks/CRUD/ProjectNode_History";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import SearchIcon from "../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../assets/img/searchlist-red-icn.svg";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
import ProjectHealthSheetDrawer from "./ProjectHealthSheetDrawer";
// Added by Gauri for Role Access on 01 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const InitiativeCategory = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("");
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ Project Dropdown state
  const [projectOptions, setProjectOptions] = useState([{ key: "", text: "Select Project" }]);
  const [projectId, setProjectId] = useState(null);

  // ✅ Status Dropdown state
  const [statusOptions, setStatusOptions] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);

  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  // Added by Gauri for Role Access on 01 Sep 2025
  const tagId = tagMappings["Project Health Sheet Approval"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  // 🔹 Load Project Dropdown with new API
const loadProjectOptions = async () => {
  try {
    console.log("Starting loadProjectOptions...");
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userID = userdata?.employeeId;
    const loginType = userdata?.loginType || "E"; // Default to "E" if null
    const customerLoginId = userdata?.customerLoginId;

    console.log("API params:", { userID, loginType, customerLoginId });

    const res = await AxiosInstance1.get("/api/Program/GetAccessibleProjects", {
      params: { 
        UserId: userID,
        LoginType: loginType,
        IsShowReleasedProjects: true,
        CustomerLoginId: customerLoginId
      }
    });

    console.log("API response:", res.data);

    const list = res.data?.data?.ProjectList || [];
    console.log("Project list:", list);
    
    const mapped = list.map(item => ({
        key: item.projectID,
        text: item.projectName
    }));
    console.log("Mapped projects:", mapped);
    
    // Add default "Select Project" option at the beginning
    setProjectOptions([{ key: "", text: "Select Project" }, ...mapped]);
    console.log("Project options set successfully");
  } catch (error) {
    console.error("Error loading project options", error);
    // Don't show toast error on initial load, just set empty options
    setProjectOptions([{ key: "", text: "Select Project" }]);
  }
};

// 🔹 Load Status Dropdown
const loadStatusOptions = async () => {
  try {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userID = userdata?.employeeId;

    const res = await AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
      params: { 
        FieldName: "projecthealthApprovalstatus",
        userID: userID 
      }
    });

    const list = res.data?.data?.listInitiativeDetailDropDownEntity || [];
    const mapped = list.map(item => ({
        key: item.id,
        text: item.name
    }));
    // Add default "Select Status" option at the beginning
    setStatusOptions([{ key: "", text: "Select Status" }, ...mapped]);
  } catch (error) {
    console.error("Error loading status options", error);
    toast.error("Failed to load status list");
  }
};
    const handlePreviousPage = () => {
    const newPage = Math.max(currentPage - 1, 1);
    setCurrentPage(newPage);
    loadInitiativeCategory(newPage, { ...searchFilters, topActive: activeFilter });
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    loadInitiativeCategory(newPage, { ...searchFilters, topActive: activeFilter });
  };

  const handleEdit = (row) => {
    // Find the selected project name from projectOptions
    const selectedProject = projectOptions.find(project => project.key === projectId);
    const projectName = selectedProject ? selectedProject.text : "Unknown Project";
    
    setSelectedRow({
      ...row,
      cressid: row.cressid,
      projectID: row.projectID,
      projectName: projectName, // Add project name
      generatedDate: row.generatedDate,
      fromDate: row.fromDate,
      toDate: row.toDate,
      statusCode: row.statusCode,
      status: row.status,
      cost: row.cost,
      risk: row.risk,
      effort: row.effort,
      schedule: row.schedule,
      scope: row.scope,
      costComments: row.costComments,
      riskComments: row.riskComments,
      effortComments: row.effortComments,
      scheduleComments: row.scheduleComments,
      scopeComments: row.scopeComments,
      generalRemarks: row.generalRemarks,
      escalations: row.escalations,
      approverID: row.approverID,
      approverComments: row.approverComments,
      isApproverAvailable: row.isApproverAvailable,
      employeeID: row.employeeID
    });
    setDrawerOpen(true);
  };

  const handleProjectHealthSave = async (formData) => {
    setLoading(true);
    try {
      // Handle save logic here
      console.log("Saving form data:", formData);
      // Removed toast.success("Project Health Sheet saved successfully");
      setDrawerOpen(false);
      setSelectedRow(null);
      // Reload data and reset to page 1
      if (projectId) {
        setCurrentPage(1); // Reset to page 1
        loadInitiativeCategory(1, { ...searchFilters, topActive: activeFilter });
      }
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error("Error saving data");
    } finally {
      setLoading(false);
    }
  };

  // Add refresh function for drawer callbacks
  const handleRefresh = () => {
    if (projectId) {
      setCurrentPage(1); // Reset to page 1
      loadInitiativeCategory(1, { ...searchFilters, topActive: activeFilter });
    }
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
            RequestTypeID: itemToDelete.ProjectId ,
            UserName: userName,
          };
          if (projectId) params.projectId = projectId;
          
          const response = await AxiosInstance1.delete(config.api.delete, { params });
          
          if (response && (response.status === 200 || response.status === 204)) {
            toast.success('Project Health Sheet Approval deleted successfully.');
            setShowDeleteModal(false);
            setItemToDelete(null);
            await loadInitiativeCategory(); // Refresh the list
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
  // Helper function to format date to DD/MM/YYYY
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    try {
      // Handle different date formats
      let date;
      if (typeof dateString === 'string') {
        // If it's already in DD/MM/YYYY format, return as is
        if (dateString.includes('/') && dateString.split('/').length === 3) {
          return dateString;
        }
        // Parse ISO date or other formats
        date = new Date(dateString);
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime())) return dateString; // Return original if invalid
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString; // Return original if error
  }
};

  // 🔹 Load Data (only if projectId is selected)
  const loadInitiativeCategory = async (page = currentPage, filters = searchFilters) => {
    if (!projectId) {
      setData([]);
      return;
    }

    try {
      const userdata = JSON.parse(sessionStorage.getItem("user")) || {};
      const userName = userdata?.userName || "unknown";
      const roleIdFromPageAccess = getViewOptions?.[0]?.roleId;
      const roleId = roleIdFromPageAccess ?? userdata?.roleID ?? userdata?.roleId ?? userdata?.role_id;

      const params = { PageNumber: page, UserName: userName, RoleID: roleId, projectId, ...filters };
      if (filters.isActive) params.IsActive = filters.isActive;
      if (filters.topActive) params.IsActive = filters.topActive;
      if (selectedStatus) params.Status = selectedStatus;

      const res = await AxiosInstance1.get(config.api.list, { params });

      // Handle the new API response structure with cressList
      const cressList = res.data?.data?.cressList || [];
      const mapped = cressList.map(item => ({
        ...item,
        cressid: item.cressid,
        projectID: item.projectID,
        generatedDate: formatDate(item.generatedDate),
        fromDate: formatDate(item.fromDate),
        toDate: formatDate(item.toDate),
        statusCode: item.statusCode,
        status: item.status,
        cost: item.cost,
        risk: item.risk,
        effort: item.effort,
        schedule: item.schedule,
        scope: item.scope,
        costComments: item.costComments,
        riskComments: item.riskComments,
        effortComments: item.effortComments,
        scheduleComments: item.scheduleComments,
        scopeComments: item.scopeComments,
        generalRemarks: item.generalRemarks,
        escalations: item.escalations,
        approverID: item.approverID,
        approverComments: item.approverComments,
        isApproverAvailable: item.isApproverAvailable,
        employeeID: item.employeeID,
        action: (
          <>
            <Tooltip title="Edit">
              <IconButton 
                size="small" 
                onClick={() => handleEdit(item)}
                sx={{
                  color: "#666",
                  "&:hover": {
                    backgroundColor: "transparent",
                    color: "#666"
                  }
                }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {/* <Tooltip title="Delete">
              <IconButton size="small" onClick={() => handleDelete(item)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip> */}
          </>
        ),
      }));

      setData(mapped);

      const pageInfo = res.data?.paginationEntities?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5,
      });
    } catch (error) {
      console.error("Error loading list", error);
      setData([]);
    }
  };
// Load project options when component mounts
useEffect(() => {
  if (getViewOptions) {
    console.log("Loading project options...");
    loadProjectOptions();
  }
}, [getViewOptions]);

useEffect(() => {
  if (!projectId) {
    setStatusOptions([]);
    setSelectedStatus(null);
    return;
  }
  if (!getViewOptions) return;

  // Load dropdowns tied to project
  loadStatusOptions();

  // Reset pagination on context changes
  setCurrentPage(1);
}, [projectId, activeFilter, searchFilters, getViewOptions]);

// whenever currentPage (or selectedStatus) changes, fetch THAT page
useEffect(() => {
  if (!projectId || !getViewOptions) return;
  loadInitiativeCategory(currentPage, { ...searchFilters, topActive: activeFilter });
}, [projectId, currentPage, selectedStatus, getViewOptions]); 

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
      {/* 🔹 Header with Project and Status Dropdowns */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {/* Project Name Dropdown */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <label style={{color: "#333", fontSize: "14px" }}>
              Project Name
            </label>
          <Dropdown
            placeholder="Select Project"
            options={projectOptions}
            selectedKey={projectId || ""}
            styles={{ dropdown: { width: 250 } }}
            onChange={(e, option) => {
              setProjectId(option.key || null);
              setCurrentPage(1);
              setSelectedStatus(null); // Reset status when project changes
            }}
          />
          </div>

          {/* Status Dropdown - Only show when project is selected */}
          {projectId && (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ color: "#333", fontSize: "14px" }}>
                Status
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Dropdown
                  placeholder="Select Status"
                  options={statusOptions}
                  selectedKey={selectedStatus || ""}
                  styles={{ dropdown: { width: 200 } }}
                  onChange={(e, option) => {
                    setSelectedStatus(option.key || null);
                  }}
                />
                <PrimaryButton 
                  onClick={() => {
                    setCurrentPage(1);
                    loadInitiativeCategory(1, { ...searchFilters, topActive: activeFilter });
                  }}
                  // styles={{ root: { backgroundColor: "#ffc107", color: "#000" } }}
                >
                  Show
                </PrimaryButton>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {/* {!hasActiveFilters() ? (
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
          <PrimaryButton 
            onClick={() => { setSelectedRow(null); setDrawerOpen(true); }} 
            disabled={!projectId} // ✅ disable Add until project selected
          >
            Add
          </PrimaryButton> */}
        </div>
      </Box>

      {/* Advanced Filter Section (same as your file) */}
      {showSearchForm && (
        <ConfigSearchAdvanceForm
          fields={[
            { name: "requestType", label: "Project Health Sheet Approval", placeholder: "Enter Project Health Sheet Approval" },
            { 
              name: "isActive", 
              label: "Active", 
              type: "dropdown",
              placeholder: "Select Status",
              options: [
                { key: "true", text: "Yes" },
                { key: "false", text: "No" }
              ]
            }
          ]}
          searchFilters={searchFilters}
          onSearch={(filters) => {
            setSearchFilters(filters);
            setCurrentPage(1);
            loadInitiativeCategory(1, filters);
          }}
          onClearFilters={() => {
            setSearchFilters({});
            setCurrentPage(1);
            loadInitiativeCategory(1, { topActive: activeFilter });
          }}
          onClose={() => setShowSearchForm(false)}
        />
      )}

      {/* Table Section */}
      <ConfigCrudTable 
        columns={config.tableColumns} 
        data={!projectId ? [] : data}
        emptyMessage={!projectId ? "Please select a Project to view details" : "There are no items to show in this view."}
      />
        <DrawerForm
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography  sx={{ fontSize: 12 }}>
              Project Health Sheet Approval Details
            </Typography>
            <Tooltip title="Close">
              <IconButton onClick={() => setDrawerOpen(false)} sx={{ position: "absolute", top: 8, right: 8 }}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        }
        detailsContent={
          <div style={{ padding: '20px' }}>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = {
                requestType: e.target.requestType.value,
                isActive: e.target.isActive.checked,
                projectID : selectedRow?.projectID 
              };
              handleProjectHealthSave(formData);
            }}>
              {/* Save Button */}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
                  Save
          </PrimaryButton>
        </div>
              <div className="col-sm-12 text-end form-group">
                <label className="form-label IM_label">
                  (<span style={{ color: "red" }}>*</span> Mandatory)
                </label>
              </div>
              {/* Top Row */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                    Project Health Sheet Approval <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="requestType"
                    defaultValue={selectedRow?.requestType || ''}
                    placeholder="Enter Project Health Sheet Approval"
                    maxLength={50}
                    onInput={(e) => {
                      if (e.target.value.length > 50) {
                        e.target.value = e.target.value.slice(0, 50);
                      }
                    }}
                    style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>
                    {/* Top */}
                <div style={{ flex: 1 , marginTop: '25px'}}>
                <label style={{ color: '#333', fontSize: '14px', fontWeight: '500' }}>Active</label>
                <input type="checkbox" name="isActive" defaultChecked={selectedRow ? selectedRow.isActive === 'Yes' : true} style={{ marginLeft: '8px' }} />
                
              </div>
        
              </div>
            </form>
          </div>
        }
        historyContent={
          selectedRow ? (
            <ProjectNode_History
              auditType="ProjectHealth"
              refId={selectedRow?.cressid}
              projectId={selectedRow?.projectID}
            />
          ) : null
        }
      />

      {/* Project Health Sheet Drawer */}
      <ProjectHealthSheetDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        selectedRow={selectedRow}
        onSave={handleProjectHealthSave}
        onRefresh={handleRefresh}
        loading={loading}
      />

      {/* Pagination */}
      <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
        <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
          <ArrowBackIcon />
        </IconButton>
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
          Page {currentPage}
        </Typography>
        <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}>
          <ArrowForwardIcon />
        </IconButton>
      </Box>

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

export default InitiativeCategory;
