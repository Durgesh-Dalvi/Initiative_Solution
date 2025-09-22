import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import { TextField, Checkbox } from '@fluentui/react';
import Table from 'react-bootstrap/Table';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { toast } from 'react-toastify';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { PrimaryButton, Dropdown } from "@fluentui/react";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const ChecklistMakerTabContent = ({ questionnaireID, ChecklistMakerPermission, getViewOptions }) => {
  const [data, setData] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    maker: '',
    isActive: true
  });
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentUniqueID, setCurrentUniqueID] = useState(null);
  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalItems: 0,
    pageSize: 5
  });
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'true', 'false'
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [makerOptions, setMakerOptions] = useState([]);

  // Added by Gauri for Role Access on 10 Sep 2025
  const {
    a: canAdd = false,
    e: canEdit = false,
    d: canDelete = false,
    v: canView = false,
  } = ChecklistMakerPermission || {};

  // API endpoints
  const API_ENDPOINTS = {
    GET: '/api/ChecklistMasters/GetChecklistMakerDetails',
    POST: '/api/ChecklistMasters/PostChecklistMakerDetails',
    PUT: '/api/ChecklistMasters/UpdateChecklistMakerDetails',
    DELETE: '/api/ChecklistMasters/DeleteChecklistMakerDetails'
  };

  // Pagination controls
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };
  const handleNextPage = () => {
    if (currentPage < pagination.totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Load data
  const loadData = async () => {
    if (!questionnaireID) return;

    try {
      const params = {
        questionnaireID,
        PageNumber: currentPage,
        // pageSize: pagination.pageSize 
      };
      if (activeFilter !== 'all') {
        params.isActive = activeFilter === 'true';
      }

      const response = await AxiosInstance1.get(API_ENDPOINTS.GET, { params });

      if (response?.status === 200) {
        setData(response.data?.data || []);
        const paginationData = response.data?.paginationEntities?.[0] || {};
        setPagination({
          totalPages: paginationData.totalPages || 1,
          totalItems: paginationData.totalRecords || 0,
          pageSize: paginationData.pageSize || 10
        });
      }
    } catch (error) {
      console.error('Error loading checklist maker details:', error);
      toast.error('Failed to load checklist maker details');
    }
  };

  // Fetch dropdown options for maker field (Add vs Edit)
  const fetchMakerOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      // Decide FieldName and UniqueID based on whether we are editing a row or adding new
      const fieldName = editingItem ? 'checklist_maker_edit' : 'checklist_maker';
      const uniqueIdForDropdown = editingItem?.uniqueID ?? currentUniqueID ?? questionnaireID;

      console.log('Fetching maker options with:', { fieldName, uniqueIdForDropdown, editingItem: !!editingItem });

      const response = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: {
          IdeaId: questionnaireID,
          userID: employeeId,
          FieldName: fieldName,
          UniqueID: uniqueIdForDropdown
        }
      });

      if (response?.status === 200) {
        const options = response.data?.data?.listInitiativeDetailDropDownEntity?.map((item) => ({
          key: Number(item.id), // ensure number
          text: item.name
        })) || [];
        console.log('Maker options loaded:', options);
        setMakerOptions(options);
      }
    } catch (error) {
      console.error('Error fetching maker options:', error);
      toast.error('Failed to load maker options');
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!formData.maker) {
      toast.error('Maker should not be left blank');
      return;
    }

    try {
      let response;
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "Admin";

      if (editingItem) {
        const updatePayload = {
          uniqueID: editingItem?.uniqueID ?? currentUniqueID, // use row’s uniqueID or fallback to stored
          MakerID: formData.maker,
          isActive: formData.isActive,
          ModifiedBy: userName,
          id: editingItem.id
        };
        response = await AxiosInstance1.put(API_ENDPOINTS.PUT, null, { params: updatePayload });
      } else {
        const createPayload = {
          QuestionnaireID: currentUniqueID ?? questionnaireID,   // ✅ use parent uniqueID from GET
          MakerID: formData.maker,
          isActive: formData.isActive,
          CreatedBy: userName
        };
        response = await AxiosInstance1.post(API_ENDPOINTS.POST, null, { params: createPayload });
      }

      if (response?.status === 200) {
        toast.success(editingItem ? 'Maker updated successfully' : 'Maker saved successfully');
        setShowForm(false);
        resetForm();
        await loadData();
      }
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
    }
  };

  // Handle delete
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      const params = { CheckListMakerID: itemToDelete.uniqueID };
      const response = await AxiosInstance1.delete(API_ENDPOINTS.DELETE, { params });

      if (response?.status === 200) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("cannot be deleted")) {
            toast.error(resultMessage);
          } else {
            toast.success("Checklist Maker deleted successfully.");
            await loadData();
          }
        } else {
          toast.success("Checklist Maker deleted successfully.");
          await loadData();
        }
        setShowDeleteModal(false);
      } else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error("Error deleting record");
    }
  };

  // Handle edit
  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      maker: Number(item.makerID), // fix for dropdown value
      isActive: item.isActive
    });
    setShowForm(true);
    // Refresh dropdown options for edit mode
    setTimeout(() => {
      fetchMakerOptions();
    }, 100);
  };

  // Add new
  const handleAdd = () => {
    setEditingItem(null);
    resetForm();
    setShowForm(true);
    // Refresh dropdown options for add mode
    setTimeout(() => {
      fetchMakerOptions();
    }, 100);
  };
  const handleCancelAdd = () => {
    setShowForm(false);
    resetForm();
  };
  const resetForm = () => {
    setFormData({ maker: '', isActive: true });
    setEditingItem(null);
  };

  // Load data when component mounts or changes
  useEffect(() => {
    if (questionnaireID && getViewOptions) {
      loadData();
      fetchMakerOptions();
    }
  }, [questionnaireID, currentPage, activeFilter, getViewOptions]);

  // Separate useEffect for dropdown refresh when editingItem changes
  useEffect(() => {
    if (showForm && questionnaireID) {
      fetchMakerOptions();
    }
  }, [editingItem, showForm]);

  if (!questionnaireID) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Please select a checklist maker to view details
        </Typography>
      </Box>
    );
  }

  return (
    <div className="p-3">
      <Box sx={{ p: 2 }}>
        {/* Filter Section */}
        <div className='row'>
          <div className='col-sm-2 mt-2 text-end'>
            <label className='form-label'>Is Active</label>
          </div>
          <div className='col-sm-6'>
            <Dropdown
              placeholder="Select Active"
              selectedKey={activeFilter}
              options={[
                { key: "all", text: "Select Is Active" },
                { key: "true", text: "Yes" },
                { key: "false", text: "No" }
              ]}
              styles={{ dropdown: { width: 210 } }}
              onChange={(event, option) => {
                setActiveFilter(option.key);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className='col-sm-4 d-flex justify-content-end gap-2'>
            {/* Added by Gauri for Role Access on 10 Sep 2025 */}
            {!showForm && canAdd ? (
              <PrimaryButton onClick={handleAdd}>Add</PrimaryButton>
            ) : (
              <>
                <div className="row d-flex justify-content-end">
                  <div className="d-flex gap-2">
                    {((!editingItem && canAdd) || (editingItem && canEdit)) && (
                      <PrimaryButton onClick={handleSubmit}>
                        Save
                      </PrimaryButton>
                    )}
                    <PrimaryButton onClick={handleCancelAdd}>
                      Cancel
                    </PrimaryButton>
                  </div>

                  {showForm && (
                    <div className="row d-flex justify-content-end">
                      <div className="col-sm-12 text-end mt-2">
                        <span className="form-label IM_label">
                          (<span style={{ color: "red" }}>*</span> Mandatory)
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </>

            )}
          </div>
        </div>

        {/* Inline Add/Edit Form */}
        {showForm && (
          <div className='row'>
            <div className='col-sm-6 mt-2'>
              <label className='form-label'>
                Maker <span style={{ color: "red" }}>*</span>
              </label>
              <Dropdown
                placeholder="Select Maker"
                selectedKey={formData.maker}
                options={makerOptions}
                onChange={(event, option) => {
                  setFormData({ ...formData, maker: option ? option.key : '' });
                }}
                styles={{ dropdown: { width: '100%' } }}
              />
            </div>
            <div className='col-sm-6 mt-2 d-flex flex-column-reverse align-items-center'>
              <div className='row d-flex align-items-end'>
                <div className='col-sm-4 d-flex justify-content-end ps-0 pe-0'>
                  <label className='form-label mt-1 pb-0 '>Active</label>
                </div>
                <div className='col-sm-4 d-flex justify-content-start mb-2'>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    name="isActive"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <Table striped hover className='mt-4'>
          <thead>
            <tr style={{ backgroundColor: '#f5f5f5' }}>
              <th>Maker</th>
              <th>Is Active</th>
              <th style={{ textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', color: "#666" }}>
                  There are no items to show in this view.
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id || item.makerID}>
                  <td>{item.employeeName}</td>
                  <td>{item.isActive ? 'Yes' : 'No'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <div className='d-flex justify-content-center gap-2'>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEdit(item)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {/* Added by Gauri for Role Access on 10 Sep 2025 */}
                      {canDelete && (
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setItemToDelete(item);
                              setShowDeleteModal(true);
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>

        {/* Pagination */}
        <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
          <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
            <ArrowBackIcon />
          </IconButton>
          <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
            Page {currentPage}
          </Typography>
          <IconButton
            onClick={handleNextPage}
            disabled={currentPage >= pagination.totalPages}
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
            <PrimaryButton text="Yes" onClick={confirmDelete} />
            <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
          </DialogFooter>
        </Dialog>
      </Box>
    </div>
  );
};

export default ChecklistMakerTabContent;
