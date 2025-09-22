import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './PracticeConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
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
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 05 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const Practice = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;

  // For Filter Section 
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Added by Madhuri.K for Role Access on 05 Sep 2025
  const tagId = tagMappings["Practice"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Project Type dropdown state
  const [projectTypeOptions, setProjectTypeOptions] = useState([]);

  // Function to fetch project types for dropdown
  const fetchProjectTypes = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId || userdata?.userID || "60";
      
      const params = {
        userID: userID,
        FieldName: "ProjectType"
      };
      
      const response = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', { params });
      const projectTypes = response.data?.data?.listInitiativeDetailDropDownEntity || [];
      const options = [
        { key: "0", text: "Select Project Type" },
        ...projectTypes.map(item => ({
          key: item.id.toString(),
          text: item.name
        }))
      ];
      setProjectTypeOptions(options);
    } catch (error) {
      console.error("Error fetching project types:", error);
      setProjectTypeOptions([{ key: "0", text: "Select Project Type" }]);
    }
  };

  // Pagination controls
  const handlePreviousPage = () => setCurrentPage(Math.max(currentPage - 1, 1));
  const handleNextPage = () => setCurrentPage(currentPage + 1);

  // ✅ Fixed handleEdit
  const handleEdit = (row) => {
    console.log("handleEdit called with row:", row);

    const selectedRowData = {
      ...row,
      practice: row.projectType,                  // keep practice name
      practiceID: row.practiceID,
      projectType: row.projectTypeID?.toString()  // dropdown expects string key
    };

    console.log("Setting selectedRow to:", selectedRowData);
    setSelectedRow(selectedRowData);
    setIsEditMode(true);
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
      const params = { PracticeID: itemToDelete.practiceID };
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      
      if (response && (response.status === 200 || response.status === 204)) {
        // Check for custom error message in response
        const resultMessage = response.data?.ResultModel?.[0]?.result || response.data?.data?.ResultModel?.[0]?.result;
        
        if (resultMessage && resultMessage.includes("is in use")) {
          toast.error(resultMessage);
          setShowDeleteModal(false);
        } else {
          toast.success('Practice deleted successfully.');
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadPractices();
        }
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

  // Load data
  const loadPractices = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const mappedFilters = {};
      if (filters.practice) mappedFilters.projectType = filters.practice;
      if (filters.projectType && filters.projectType !== '0') mappedFilters.projectTypeID = filters.projectType;

      const params = { pageNo: page, UserName: userName, ...mappedFilters };
      const res = await AxiosInstance1.get(config.api.list, { params });
  
      const practices = res.data?.data?.PracticeEntity || [];
      const mapped = practices.map(item => ({
        practice: item.projectType,
        practiceID: item.practiceID,
        projectTypeID: item.projectTypeID,
        action: (
          <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {canDelete && (
              <Tooltip title="Delete">
                <IconButton size="small" onClick={() => handleDelete(item)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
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
        pageSize: pageInfo.pageSize || 5
      });
    } catch (error) {
      console.error("Error loading practices", error);
      setData([]);
    }
  };

  // ✅ Fixed handleSave
  const handleSave = async (formData) => {
      if (!formData.practice || formData.practice.trim() === '') {
        toast.error('Practice should not be left blank');
        return;
      }
      if (!formData.projectType || formData.projectType === '0' || formData.projectType.trim() === '') {
        toast.error('Project Type should not be left blank');
        return;
      }

  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    
    try {
      let response;
      if (isEditMode && selectedRow?.practiceID) {
        const params = {
          PracticeID: selectedRow.practiceID,
          ProjectType: formData.practice,
          ProjectTypeID: Number(formData.projectType),  //  ensure numeric
          ModifiedBy: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        const params = {
          projectType: formData.practice,
          projectTypeID: Number(formData.projectType),  // ensure numeric
          createdBy: userID,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
  
      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.ResultModel?.[0]?.result 
          || response.data?.data?.ResultModel?.[0]?.result
          || response.data?.message?.ResultModel?.[0]?.result 
          || response.data?.data?.Result?.[0]?.result;
      
        if (resultMessage && resultMessage.includes("already exists")) {
          toast.error(resultMessage);
        } else {
          toast.success(isEditMode ? 'Practice Updated Successfully' : 'Practice Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          setIsEditMode(false);
          await loadPractices();
        }
      } else {
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error('Error while saving data');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    loadPractices();
    fetchProjectTypes();
  }, [currentPage]);

  useEffect(() => {
    if (getViewOptions) {
      loadPractices();
    }
  }, [currentPage, getViewOptions]);

  return (
    <div className="p-3">
      {!hasAnyPermission ? (
        <div className="text-center mt-4 py-2" style={{ backgroundColor: "#F1F1F1" }}>
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="container mt-2">
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <div><Typography variant="h4">{config.title}</Typography></div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                {!Object.keys(searchFilters).length ? (
                  <Tooltip title="Search">
                    <img src={SearchIcon} alt="Search" onClick={() => setShowSearchForm(prev => !prev)} style={{ cursor: 'pointer' }} />
                  </Tooltip>
                ) : (
                  <Tooltip title="Applied Filter">
                    <img src={SearchRedIcon} alt="Active Search" onClick={() => setShowSearchForm(prev => !prev)} style={{ cursor: 'pointer' }} />
                  </Tooltip>
                )}
                {canAdd && (
                  <PrimaryButton onClick={() => { setSelectedRow(null); setIsEditMode(false); setDrawerOpen(true); }}>
                    Add
                  </PrimaryButton>
                )}
              </div>
            </Box>

            {showSearchForm && (
              <ConfigSearchAdvanceForm
                fields={[
                  { name: "practice", label: "Practice", placeholder: "Enter Practice" },
                  { name: "projectType", label: "Project Type", type: "dropdown", placeholder: "Select Project Type", options: projectTypeOptions }
                ]}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setSearchFilters(filters);
                  setCurrentPage(1);
                  loadPractices(1, filters);
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1);
                  loadPractices(1, {});
                }}
                onClose={() => setShowSearchForm(false)}
              />
            )}

            {getViewOptions && (
              <ConfigCrudTable columns={config.tableColumns} data={data} />
            )}

            <DrawerForm
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              title={
                <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: 16 }}>
                    Practice Details
                  </Typography>
                  <Tooltip title="Close">
                    <IconButton onClick={() => setDrawerOpen(false)} sx={{ position: "absolute", top: 8, right: 8 }}>
                      <CloseIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              }
              detailsContent={
                <DetailsContentForm
                  fields={[
                    { name: "practice", 
                      // label: "Practice  <span style={{ color: "red" }}>*</span>", 
                      label: (
                        <span>
                          Practice <span style={{ color: "red" }}>*</span>
                        </span>
                      ),
                      placeholder: "Enter Practice", maxLength: 100,
                    onInput: (e) => {
                      if (e.target.value.length > 100) {
                        e.target.value = e.target.value.slice(0, 100);
                      }
                    }
                    },

                    { name: "projectType", 
                      // label: "Project Type <span style={{ color: "red" }}>*</span> ",
                      label: (
                        <span>
                          Project Type <span style={{ color: "red" }}>*</span>
                        </span>
                      ),  
                      type: "dropdown", placeholder: "Select Project Type", options: projectTypeOptions }
                  ]}
                  // ✅ Fixed initialValues
                  initialValues={{
                    practice: selectedRow?.practice || '',
                    practiceID: selectedRow?.practiceID,
                    projectType: selectedRow?.projectType || "0"
                  }}
                  onSubmit={handleSave}
                  loading={loading}
                  submitLabel="Save"
                  canAdd={canAdd}
                  canEdit={canEdit}
                  canDelete={canDelete}
                  canView={canView}
                  isEdit={!!selectedRow}
                />
                }
                historyContent={
                  selectedRow ? (
                    <Config_ProjectHistoryTable
                      auditType='Practice'
                      refId={selectedRow?.practiceID}
                    />
                  ) : null
                }             
            />

            <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
              <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>Page {currentPage}</Typography>
              <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}>
                <ArrowForwardIcon />
              </IconButton>
            </Box>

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
          </div>
        </>
      )}
    </div>
  );
};

export default Practice;
