
import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './UserGroupConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import UserGroupAccessHistory from "app/hooks/CRUD/UserGroupAccessHistory";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";


const UserGroup = () => {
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

  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["User Groups"];  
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
    setSelectedRow({
      ...row,
      userGroup: row.roleDescription,
      userGroupID: row.roleID,
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  // Helper: extract resultText from various API shapes
  const extractResultText = (res) => {
    if (!res) return '';
    return (
      res.data?.resultModel?.[0]?.result ||
      res.data?.ResultModel?.[0]?.result ||
      res.data?.data?.ResultModel?.[0]?.result ||
      res.resultModel?.[0]?.result ||
      ''
    );
  };

  const lower = (s) => (s || '').toString().toLowerCase();

  // Save (Add / Edit)
  const handleSave = async (formData) => {
    if (!formData.userGroup || formData.userGroup.trim() === '') {
      toast.error('User Group should not be left blank');
      return;
    }
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    
    try {
      let response;
      if (selectedRow && selectedRow.userGroupID) {
        // ✅ EDIT (PUT with query parameters)
        const params = {
          RoleDescription: formData.userGroup,
          UniqueID: selectedRow.userGroupID,
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        // ✅ ADD (POST with query parameters)
        const params = {
          RoleDescription: formData.userGroup,
          UserName: userName
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
  
      if (response && (response.status === 200 || response.status === 201)) {
        const serverMessage = response.data?.message || response.data?.Message || '';
        const resultText = extractResultText(response);
        const rt = lower(resultText);
        const sm = lower(serverMessage);

        // error indicators -> priority: if resultText or serverMessage contain these, show error
        const errorKeywords = ['already exists', 'exists', 'in use', 'cannot be deleted', 'cannot be deleted.', 'cannot be deleted', 'cannot delete', 'is in use', 'is in use, and cannot be deleted', 'cannot'];
        const hasError = errorKeywords.some(k => rt.includes(k) || sm.includes(k));

        if (hasError) {
          // prefer resultText if present, else serverMessage
          const errMsg = resultText || serverMessage || 'Operation failed';
          toast.error(errMsg);
          return; // keep drawer open for user to correct
        }

        // success indicators
        const successKeywords = ['success', 'inserted', 'updated', 'deleted'];
        const hasSuccess = successKeywords.some(k => rt.includes(k) || sm.includes(k));

        if (hasSuccess) {
          const cleanMessage = selectedRow ? 'User Group updated successfully' : 'User Group saved successfully';
          toast.success(cleanMessage);
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadUserGroups();
          return;
        }

        // fallback: if HTTP ok and no explicit error, treat as success
        const fallbackMessage = selectedRow ? 'User Group updated successfully' : 'User Group saved successfully';
        toast.success(fallbackMessage);
        setDrawerOpen(false);
        setSelectedRow(null);
        await loadUserGroups();
        return;
      } else {
        // non-200/201: try to parse error
        const resultText = extractResultText(response);
        const errMsg = resultText || response?.data?.message || 'Unexpected response from server';
        toast.error(errMsg);
      }
    } catch (error) {
      console.error("Error saving data:", error);
      if (error.response) {
        // prioritize explicit error messages from server
        const resultText = extractResultText(error.response);
        if (resultText) {
          toast.error(resultText);
        } else if (error.response.data?.errors) {
          const errors = error.response.data.errors;
          const firstError = Object.values(errors)[0];
          if (firstError && firstError.length > 0) {
            toast.error(firstError[0]);
          } else {
            toast.error(`Server Error: ${error.response.status}`);
          }
        } else {
          toast.error(`Server Error: ${error.response.status}`);
        }
      } else if (error.request) {
        toast.error('Network Error: No response from server');
      } else {
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Load List API
  const loadUserGroups = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "Admin";
      
      const params = { 
        RoleDescription: filters.roleDescription || '',
        PageNumber: page, 
        PageSize: pagination.pageSize 
      };
      const res = await AxiosInstance1.get(config.api.list, { params });
  
      const groups = res.data?.data?.groupAccess || res.data?.groupAccess || [];
      const mapped = groups.map(item => ({
        userGroup: item.roleDescription,
        userGroupID: item.roleID,
        action: (
          <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit({...item, userGroupID: item.roleID})}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {canDelete && (
              <Tooltip title="Delete">
                <IconButton size="small" onClick={() => handleDelete({...item, userGroupID: item.roleID})}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </>
        ),
        ...item,
      }));
      setData(mapped);

      const pageInfo = res.data?.paginationEntity?.[0]
        || res.data?.paginationEntities?.[0]
        || res.data?.data?.paginationEntity?.[0]
        || res.data?.data?.paginationEntities?.[0]
        || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

    } catch (error) {
      console.error("Error loading user groups", error);
      setData([]);
    }
  };

  // Delete confirmation
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    
    try {
      const params = {
        UniqueID: itemToDelete.userGroupID
      };
      
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      
      if (response && (response.status === 200 || response.status === 204)) {
        const resultText = extractResultText(response);
        const serverMessage = response.data?.message || response.data?.Message || '';
        const rt = lower(resultText);
        const sm = lower(serverMessage);

        // error keywords (priority)
        const errorKeywords = ['already exists', 'exists', 'in use', 'cannot be deleted', 'cannot delete', 'cannot'];
        const hasError = errorKeywords.some(k => rt.includes(k) || sm.includes(k));

        if (hasError) {
          const errMsg = resultText || serverMessage || 'Failed to delete record';
          toast.error(errMsg);
          setShowDeleteModal(false);
          return;
        }

        // success if contains success-like word
        const successKeywords = ['success', 'deleted', 'deleted successfully'];
        const hasSuccess = successKeywords.some(k => rt.includes(k) || sm.includes(k));

        if (hasSuccess) {
          // Normalize message to "User Group deleted successfully"
          const clean = 'User Group deleted successfully';
          toast.success(clean);
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadUserGroups();
          return;
        }

        // fallback: treat as success if HTTP ok and no explicit error found
        const fallback = serverMessage || resultText || 'User Group deleted successfully';
        toast.success(fallback.replace(/User Group Access/gi, "User Group"));
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadUserGroups();
      } else {
        const resultText = extractResultText(response);
        const errorMsg = resultText || response?.data?.message || 'Failed to delete record';
        toast.error(errorMsg);
        setShowDeleteModal(false);
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      // prefer error response messages if available
      if (error.response) {
        const resultText = extractResultText(error.response);
        if (resultText) {
          toast.error(resultText);
        } else {
          toast.error('Error deleting record');
        }
      } else {
        toast.error('Error deleting record');
      }
      setShowDeleteModal(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserGroups();
  }, [currentPage]);

  useEffect(() => {
    if (getViewOptions) {
      loadUserGroups();
    }
    // eslint-disable-next-line
  }, [getViewOptions]);

  return (
    <div className="container mt-2">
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
                {canAdd && (
                  <PrimaryButton color="primary" onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
                    Add
                  </PrimaryButton>
                )}
              </div>
            </Box>

            {showSearchForm && (
              <ConfigSearchAdvanceForm
                fields={[{ name: "roleDescription", label: "User Group", placeholder: "Enter User Group" }]}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setSearchFilters(filters);
                  setCurrentPage(1);
                  loadUserGroups(1, filters);
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1);
                  loadUserGroups(1, {});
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
                  <Typography variant="h6" sx={{ fontSize: 16 }}>User Group Details</Typography>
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
                    { 
                      name: "userGroup",
                      label: (
                        <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                          User Group <span style={{ color: 'red' }}>*</span>
                        </label>
                      ),
                      placeholder: "Enter User Group",
                      maxLength: 50,
                      onInput: (e) => {
                        if (e.target.value.length > 50) {
                          e.target.value = e.target.value.slice(0, 50);
                        }
                      }
                    }
                  ]}
                  initialValues={{
                    userGroup: selectedRow?.userGroup || '',
                    userGroupID: selectedRow?.userGroupID
                  }}
                  onSubmit={handleSave}
                  loading={loading}
                  submitLabel="Save"
                  canDelete={canDelete}
                  isEdit={!!selectedRow}
                  canAdd={canAdd}
                  canEdit={canEdit}  
                />
              }
              historyContent={
                selectedRow ? (
                  <UserGroupAccessHistory
                    roleId={selectedRow?.userGroupID}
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

export default UserGroup;
