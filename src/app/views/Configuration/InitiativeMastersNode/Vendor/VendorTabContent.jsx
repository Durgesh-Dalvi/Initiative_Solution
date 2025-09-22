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
import VendorContactDrawer from './VendorContactDrawer';


const VendorTabContent = ({ VendorIDs, VendorPermission }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalItems: 0,
    pageSize: 5
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [makerOptions, setMakerOptions] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Added by Gauri for Role Access on 13 Sep 2025
  const {
    a: canAdd = false,
    e: canEdit = false,
    d: canDelete = false,
    v: canView = false
  } = VendorPermission || {};

  // API endpoints
  const API_ENDPOINTS = {
    GET: '/api/InitiativeMaster/GetVendorContacts',
    POST: '/api/InitiativeMaster/PostVendorContact',
    PUT: '/api/InitiativeMaster/PutVendorContact',
    DELETE: '/api/InitiativeMaster/DeleteVendorContact'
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
    if (!VendorIDs) return;
    setLoading(true);

    try {
      const params = { 
        vendorID: VendorIDs, 
        PageNumber: currentPage, 
        // pageSize: pagination.pageSize 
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
      console.error('Error loading vendor contact details:', error);
      toast.error('Failed to load vendor contact details');
    } finally {
      setLoading(false);
    }
  };

  // Fetch dropdown options for maker field
  const fetchMakerOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      
      const response = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { 
          userID: employeeId, 
          FieldName: 'vendor_contact' 
        }
      });

      if (response?.status === 200) {
        const options = response.data?.data?.listInitiativeDetailDropDownEntity?.map((item) => ({
          key: Number(item.id), // ensure number
          text: item.name
        })) || [];
        setMakerOptions(options);
      }
    } catch (error) {
      console.error('Error fetching maker options:', error);
      toast.error('Failed to load maker options');
    }
  };

  // Handle form submission from drawer
  const handleSave = async (formData, editingItem) => {
    let response;
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    
    if (editingItem) {
      // Edit mode - PUT API
      const updatePayload = {
        VendorContactID: editingItem.vendorContactID,
        ContactPerson: formData.maker,
        Email: formData.email,
        Mobile: formData.mobile,
        Phone: formData.phone,
        Fax: formData.fax,
        OnlineContacts: formData.onlineContacts,
        UserName: userName
      };
      response = await AxiosInstance1.put('/api/InitiativeMaster/PutVendorContact', null, { params: updatePayload });
    } else {
      // Add mode - POST API
      const createPayload = {
        VendorID: VendorIDs,
        ContactPerson: formData.maker,
        TypeOfContactID: formData.contactType,
        Email: formData.email,
        Mobile: formData.mobile,
        Phone: formData.phone,
        Fax: formData.fax,
        OnlineContacts: formData.onlineContacts,
        UserName: userName
      };
      response = await AxiosInstance1.post('/api/InitiativeMaster/PostVendorContact', null, { params: createPayload });
    }

    if (response?.status === 200) {
      toast.success(editingItem ? 'Contact Person updated successfully' : 'Contact Person saved successfully');
      await loadData();
    }
  };

  // Handle delete
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    try {
      const params = { VendorContactIDs: itemToDelete.vendorContactID };
      const response = await AxiosInstance1.delete('/api/InitiativeMaster/DeleteVendorContact', { params });

      if (response?.status === 200) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("cannot be deleted")) {
            toast.error(resultMessage);
          } else {
            toast.success("Vendor Contact deleted successfully.");
            await loadData();
          }
        } else {
          toast.success("Vendor Contact deleted successfully.");
          await loadData();
        }
        setShowDeleteModal(false);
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

  // Handle edit
  const handleEdit = (item) => {
    setEditingItem(item);
    setDrawerOpen(true);
  };

  // Add new
  const handleAdd = () => {
    setEditingItem(null);
    setDrawerOpen(true);
  };

  // Close drawer
  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingItem(null);
  };

  // Load data when component mounts or changes
  useEffect(() => {
    if (VendorIDs) {
      loadData();
      fetchMakerOptions();
    }
  }, [VendorIDs, currentPage]);

  if (!VendorIDs) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Please select a vendor to view details
        </Typography>
      </Box>
    );
  }



  return (
    <Box sx={{ p: 2 }}>
             {/* Add Button Section */}
       <div className='row'>
         <div className='col-sm-8'></div>
         <div className='col-sm-4 d-flex justify-content-end gap-2'>
          {/* Added by Gauri for Role Access on 13 Sep 2025 */}
          {canAdd && (
           <PrimaryButton onClick={handleAdd}>Add</PrimaryButton>
          )}
         </div>
       </div>


      {/* Table */}
      <Table striped hover className='mt-4'>
                 <thead>
           <tr style={{ backgroundColor: '#f5f5f5' }}>
             <th>Contact Person</th>
             <th>Type of Contact</th>
             <th>Email</th>
             <th>Mobile</th>
             <th>Phone</th>
             <th>Fax</th>
             <th>Online Contacts</th>
             <th style={{ textAlign: 'center' }}>Action</th>
           </tr>
         </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={8} style={{ textAlign: 'center', color: "#666" }}>
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ textAlign: 'center', color: "#666" }}>
                There are no items to show in this view.
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={item.id || item.vendorContactID}>
                <td>{item.contactPerson || "NA"}</td>
                <td>{item.contactType || "NA"}</td>
                <td>{item.email || "NA"}</td>
                <td>{item.mobile || "NA"}</td>
                <td>{item.phone || "NA"}</td>
                <td>{item.fax || "NA"}</td>
                <td>{item.onlineContacts || "NA"}</td>
                <td style={{ textAlign: 'center' }}>
                  <div className='d-flex justify-content-center gap-2'>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => handleEdit(item)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {/* Added by Gauri for Role Access on 13 Sep 2025 */}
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

      {/* Vendor Contact Drawer */}
      <VendorContactDrawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        editingItem={editingItem}
        vendorID={VendorIDs}
        onSave={handleSave}
        makerOptions={makerOptions}
        canAdd={canAdd}   // Added by Gauri for Role Access on 13 Sep 2025
        canEdit={canEdit}   // Added by Gauri for Role Access on 13 Sep 2025
      />

    </Box>
  );
};

export default VendorTabContent;
