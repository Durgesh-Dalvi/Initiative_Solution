import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import { TextField } from '@fluentui/react';
import Table from 'react-bootstrap/Table';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { toast } from 'react-toastify';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { PrimaryButton } from "@fluentui/react";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";


const DocumentsCategoryTabContent = ({ categoryID, SubCategoryPermission }) => {
  const [data, setData] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    subCategory: '',
    directoryName: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalItems: 0,
    pageSize: 5
  });
  const [activeFilter, setActiveFilter] = useState('all'); // kept for future use
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  // no dropdowns in this view

  // Added by Gauri for Role Access on 02 Sep 2025
  const {
    a: canAdd = false,
    e: canEdit = false,
    d: canDelete = false,
    v: canView = false,
  } = SubCategoryPermission || {};

  // API endpoints
  const API_ENDPOINTS = {
    GET: '/api/DocumentSubCategory/GetDocumentsSubCategory',
    POST: '/api/DocumentSubCategory/PostDocumentsSubCategory',
    PUT: '/api/DocumentSubCategory/UpdateDocumentsSubCategory',
    DELETE: '/api/DocumentSubCategory/DeleteDocumentsSubCategory'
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
    if (!categoryID) return;

    try {
      // Align to: SubCategoryID, SubCategory, CategoryID, PageNO, PageSize
      const params = {
        CategoryID: categoryID,
        PageNO: currentPage,
        PageSize: pagination.pageSize
      };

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
      console.error('Error loading document category details:', error);
      toast.error('Failed to load document category details');
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!formData.subCategory || String(formData.subCategory).trim() === '') {
      toast.error('Sub Category should not be left blank');
      return;
    }
    if (!formData.directoryName || String(formData.directoryName).trim() === '') {
      toast.error('Directory Name should not be left blank');
      return;
    }

    try {
      let response;
      const userdata = JSON.parse(sessionStorage.getItem("user"));

      if (editingItem) {
        // Align to PUT params: SubCategoryID, SubCategory, DirectoryName, CategoryID
        const updateParams = {
          SubCategoryID: editingItem?.subCategoryID || editingItem?.SubCategoryID,
          SubCategory: formData.subCategory,
          DirectoryName: formData.directoryName,
          CategoryID: categoryID,
          ModifiedBy: userdata?.userName
        };
        response = await AxiosInstance1.put(API_ENDPOINTS.PUT, null, { params: updateParams });
      } else {
        // Align to POST params: SubCategory, DirectoryName, CategoryID
        const createParams = {
          SubCategory: formData.subCategory,
          DirectoryName: formData.directoryName,
          CategoryID: categoryID,
          CreatedBy: userdata?.userName
        };
        response = await AxiosInstance1.post(API_ENDPOINTS.POST, null, { params: createParams });
      }

      // if (response?.status === 200) {
      //   toast.success(editingItem ? 'Sub Category updated successfully' : 'Sub Category saved successfully');
      //   setShowForm(false); 
      //   resetForm();
      //   await loadData();
      // }
      // Modified by Gauri on 10 Sep 2025 to show message from API
      if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
        const resultMsg = response.data.data.ResultModel[0].result;

        if (resultMsg === "Inserted") {
          // toast.success(editingItem ? 'Sub Category saved successfully');
          toast.success('Sub Category Saved Successfully');
          setShowForm(false);
          resetForm();
          await loadData();
        } else if (resultMsg === "Updated") {
          // toast.success(editingItem ? 'Sub Category updated successfully');
          toast.success('Sub Category Updated Successfully');
          setShowForm(false);
          resetForm();
          await loadData();
        } else {
          toast.error(resultMsg);     // error toast
        }
      } else {
        toast.error("Failed to insert Sub Category.");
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
      // Align to DELETE params: SubCategoryID
      const delParams = { SubCategoryID: itemToDelete?.subCategoryID || itemToDelete?.SubCategoryID };
      const response = await AxiosInstance1.delete(API_ENDPOINTS.DELETE, { params: delParams });

      if (response?.status === 200) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("cannot be deleted")) {
            toast.error(resultMessage);
          } else {
            // Modify alert message by Gauri on 10 Sep 2025
            toast.success(`Sub Category '${itemToDelete.subCategory}' deleted successfully.`);
            await loadData();
          }
        } else {
          // Modify alert message by Gauri on 10 Sep 2025
          toast.success(`Sub Category '${itemToDelete.subCategory}' deleted successfully.`);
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
      subCategory: item.subCategory || item.SubCategory || '',
      directoryName: item.directoryName || item.DirectoryName || ''
    });
    setShowForm(true);
  };

  // Add new
  const handleAdd = () => {
    setEditingItem(null);
    resetForm();
    setShowForm(true);
  };
  const handleCancelAdd = () => {
    setShowForm(false);
    resetForm();
  };
  const resetForm = () => {
    setFormData({ subCategory: '', directoryName: '' });
    setEditingItem(null);
  };

  // Load data when component mounts or changes
  useEffect(() => {
    if (categoryID) {
      loadData();
    }
  }, [categoryID, currentPage, activeFilter, editingItem]);

  if (!categoryID) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Please select a document category to view details
        </Typography>
      </Box>
    );
  }

  return (
    <div className="">
      <Box sx={{ p: 1 }}>
        {/* Filter Section */}
        <div className='row'>
          <div className='col-sm-12 d-flex justify-content-end gap-2'>
            {!showForm ? (
            // Added by Gauri for Role Access on 02 Sep 2025
             canAdd && <PrimaryButton onClick={handleAdd}>Add</PrimaryButton>
            ) : (
            <>
              <div className="row d-flex justify-content-end">
                <div className="d-flex gap-2 justify-content-end">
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
                Sub Category <span style={{ color: "red" }}>*</span>
              </label>
              <TextField
                value={formData.subCategory}
                onChange={(event, newValue) => setFormData({ ...formData, subCategory: newValue })}
                placeholder="Enter Sub Category"
                maxLength={45}
                onInput={(e) => {
                  if (e.target.value.length > 45) {
                    e.target.value = e.target.value.slice(0, 45);
                  }
                }}
                styles={{ root: { width: '100%' } }}
              />
            </div>
            <div className='col-sm-6 mt-2'>
              <label className='form-label'>
                Directory Name <span style={{ color: "red" }}>*</span>
              </label>
              <TextField
                value={formData.directoryName}
                onChange={(event, newValue) => setFormData({ ...formData, directoryName: newValue })}
                placeholder="Enter Directory Name"
                maxLength={15}
                onInput={(e) => {
                  if (e.target.value.length > 15) {
                    e.target.value = e.target.value.slice(0, 15);
                  }
                }}
                styles={{ root: { width: '100%' } }}
              />
            </div>
          </div>
        )}

        {/* Table */}
        <Table striped hover className='mt-2'>
          <thead>
            <tr style={{ backgroundColor: '#f5f5f5' }}>
              <th>Sub Category</th>
              <th>Directory Name</th>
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
                <tr key={item.subCategoryID || item.SubCategoryID || item.id}>
                  <td>{item.subCategory || item.SubCategory}</td>
                  <td>{item.directoryName || item.DirectoryName}</td>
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

export default DocumentsCategoryTabContent;
