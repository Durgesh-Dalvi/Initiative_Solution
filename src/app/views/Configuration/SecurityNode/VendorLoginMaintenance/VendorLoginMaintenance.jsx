import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './VendorLoginMaintenanceConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import { Dropdown } from "@fluentui/react";
import InitiativeMaster_History from "app/hooks/CRUD/InitiativeMaster_History";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const VendorLoginMaintenance = () => {
  const [currentPage, setCurrentPage] = useState(1); 
  const [percentageOptions, setPercentageOptions] = useState([]);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [nextOrderNumber, setNextOrderNumber] = useState(0);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [approvePercentage, setApprovePercentage] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [show, setShow] = useState(true);
  const [userNameOptions, setUserNameOptions] = useState([]);
  const [selectedUserName, setSelectedUserName] = useState(null);
  const [loginName, setLoginName] = useState(null);
  const [loginID, setLoginID] = useState(null);
   // Added by Madhuri.K for Role Access on 02 Sep 2025
   const tagId = tagMappings["Vendor Login Maintenance"];
   const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
   const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
   const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
   const hasAnyPermission = canAdd || canEdit || canDelete || canView;
   
  const handleToggleNote = () => {
    setShow(!show);
  }
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  const handlePreviousPage = () => {
    const newPage = Math.max(currentPage - 1, 1);
    setCurrentPage(newPage);
    loadVendorLoginMaintenances(newPage, { ...searchFilters});
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    loadVendorLoginMaintenances(newPage, { ...searchFilters});
  };

    const handleEdit = async (row) => {

    // Ensure Edit/Search options are available
    await loadDropdownOptions();

    setSelectedRow({
      ...row,
      employeeID: row.employeeID,
      // resourceApproach: row.resourceApproach,
      // isActive: row.isActive ? 'Yes' : 'No',
    });
    
    // Set the selected user name for edit mode
    setSelectedUserName((row.userName || '').trim());
    setLoginName(row.loginName);
    setLoginID(row.loginID);
    setDrawerOpen(true);
  };

  // Load dropdown options for Department and User Name
  const loadDropdownOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;
      // Load User Name options for Edit/Search view
      const userNameResponse = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { 
          userID: userID,
          FieldName: "Add_Vendor_login_Edit"
        }
      });
      
      const userNameList = userNameResponse.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mappedUserNameOptions = userNameList.map(item => ({
        key: (item.name || '').trim(),
        text: item.name
      }));
      setUserNameOptions(mappedUserNameOptions);

    } catch (error) {
      console.error("Error loading dropdown options:", error);
    }
  };

  // Load dropdown options for Add view (different FieldName)
  const loadAddViewDropdownOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;

      const userNameResponse = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { 
          userID: userID,
          FieldName: "Add_Vendor_login"
        }
      });

      const userNameList = userNameResponse.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mappedUserNameOptions = userNameList.map(item => ({
        key: (item.name || '').trim(),
        text: item.name
      }));
      setUserNameOptions([{ key: "", text: "Select User Name" }, ...mappedUserNameOptions]);
    } catch (error) {
      console.error("Error loading add view dropdown options:", error);
    }
  };

  const loadVendorLoginMaintenances = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";
      const employeeId = userdata?.employeeId || 0;
  
      // Always send defaults from logged-in user
      const params = { 
        PageNo: page, 
        // UserName: userName,
        // LoginName: loginName || userName,
        // LoginID: loginID || employeeId,
        ...filters 
      };
  
      if (filters.isActive) params.isActiveLogin = filters.isActive;
      // if (filters.topDepartment) params.department = filters.topDepartment;
  
      const res = await AxiosInstance1.get(config.api.list, { params });
  
      const VendorLoginMaintenanceDefinitions = res.data?.data || [];
      const mapped = VendorLoginMaintenanceDefinitions.map(item => {
        
        
        return {
          ...item,
          userName: item.userName,
          loginName: item.loginName,
          // role: item.role,
          // isActive: item.isActive === true ? 'Yes' : 'No',
          action: (
            <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {canDelete && (
            <Tooltip title="Delete">
            <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
            </Tooltip>
            )}
            </>
          ),
        };
      });
      
      setData(mapped);

      const pageInfo = res.data?.paginationEntities?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

      // ✅ Fix orderNumberEntity handling (auto-increment for Add view)
      const orderNumberEntity = res.data?.orderNumberEntity?.[0]; 
      if (orderNumberEntity && orderNumberEntity.orderNumber !== undefined) {
        setNextOrderNumber(orderNumberEntity.orderNumber + 1);
      }

    } catch (error) {
      console.error("Error loading priorities", error);
      setData([]);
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
        loginID: itemToDelete.loginID,
        UserName: userName,
      };
      
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      
      if (response && (response.status === 200 || response.status === 204)) {
        toast.success('Vendor Login Maintenance deleted successfully.');
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadVendorLoginMaintenances(); // Refresh the list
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

  // Activate/Deactivate login handler
  const handleToggleActiveLogin = async () => {
    if (!selectedRow || !selectedRow.loginID) {
      toast.error('No login selected');
      return;
    }
    try {
      setLoading(true);
      const params = { loginId: selectedRow.loginID };
      const response = await AxiosInstance1.put('/api/SecurityMasters/ActiveDeActiveUserLogin', null, { params });
      if (response && (response.status === 200 || response.status === 204)) {
        const msg = response.data?.message || (selectedRow.isActiveLogin ? 'Login deactivated successfully' : 'Login activated successfully');
        toast.success(msg);
        setDrawerOpen(false);
        setSelectedRow(null);
        await loadVendorLoginMaintenances(currentPage, { ...searchFilters });
      } else {
        toast.error('Failed to update login status');
      }
    } catch (error) {
      console.error('Error toggling login status:', error);
      const errMsg = error.response?.data?.message || 'Server error while updating login status';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };
const handleSave = async (formData) => {
    // Validation for required fields
    if (!formData.userName || formData.userName.trim() === '') {
      toast.error('User Name should not be left blank');
      return;
    }
    if (!formData.loginName || formData.loginName.trim() === '') {
      toast.error('Login Name should not be left blank');
      return;
    }
    
    
    // Password validation for both Add and Edit modes
    if (!formData.password || formData.password.trim() === '') {
      toast.error('Password should not be left blank');
      return;
    }
    if (!formData.confirmPassword || formData.confirmPassword.trim() === '') {
      toast.error('Confirm Password should not be left blank');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error("The 'Password' should be equal to 'Confirm Password'");
      return;
    }
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    try {
      let response;
              if (selectedRow && selectedRow.employeeID) {
         // ✅ EDIT (PUT)
         const params = {  
           employeeID: selectedRow.employeeID,
           UserName: formData.userName,
           LoginName: formData.loginName,
           loginID: selectedRow.loginID,
           Password: formData.password,
           ConfirmPassword: formData.confirmPassword,
           ModifiedBy: userName,
         };
         response = await AxiosInstance1.put(config.api.edit, null, { params });
       } else {
         // ✅ ADD (POST)
         const params = {
           UserName: formData.userName,
           LoginName: formData.loginName,
           Password: formData.password,
           ConfirmPassword: formData.confirmPassword,
           CreatedBy: userName,
         };
         response = await AxiosInstance1.post(config.api.add, null, { params });
       }
      if (response && (response.status === 200 || response.status === 201)) {
        // Try to extract message from both possible shapes
        const apiResult =
          response.data?.data?.Result?.[0]?.result ||   // response from backend
          response.data?.Result?.[0]?.result ||
          response.data?.data?.[0]?.result;
        // Show backend message if present (e.g., "'Login Name' already exists.")
        const serverMessage =
          response.data?.message ||
          response.data?.Message ||
          response.data?.data?.message ||
          response.data?.data?.Message ||
          apiResult;
        if (serverMessage && serverMessage.trim() !== '') {
          // For duplicate case or any specific message, show error and stop
          if (
            serverMessage.toLowerCase().includes('already exists') ||
            serverMessage.toLowerCase().includes('login name') ||
            serverMessage.toLowerCase().includes('password') ||
            serverMessage.toLowerCase().includes('six characters') ||
            serverMessage.toLowerCase().includes('old passowrd') ||
            serverMessage.toLowerCase().includes('new passoword') ||
            serverMessage.toLowerCase().includes('license') ||
            serverMessage.toLowerCase().includes('exceeded')
          ) {
            toast.error(serverMessage);
            setLoading(false);
            return;
          }
        }
 
        if (apiResult && apiResult.includes("already exists")) {
          toast.error("Vendor Login Maintenance already exists");
          // OR alert("Initiative Category already exists");  // if you want manual alert
        } else {
          toast.success(
            selectedRow
              ? "Vendor Login Maintenance Updated Successfully"
              : "Vendor Login Maintenance Saved Successfully"
          );
                     setDrawerOpen(false);
           setSelectedRow(null);
           setSelectedUserName(null);
           await loadVendorLoginMaintenances();
        }
      } else {
        toast.error("Unexpected response from server");
      }  
    } 
    catch (error) {
      console.error("Error saving data:", error);
    
      const serverMsg =
        error.response?.data?.message ||
        error.response?.data?.Message ||
        error.response?.data?.data?.message ||
        error.response?.data?.data?.Message ||
        error.response?.data?.result ||
        error.response?.data?.Result ||
        '';
    
      if (serverMsg) {
        if (serverMsg.includes("Old Passowrd") && serverMsg.includes("New Passoword")) {
          // 🔴 specific case for old/new password same
          toast.error("The 'Old Password' and 'New Password' fields should not be same.");
        } else if (serverMsg.toLowerCase().includes('license') || serverMsg.toLowerCase().includes('exceeded')) {
          toast.error(serverMsg);
        } else {
          // 🔴 any other backend validation message
          toast.error(serverMsg);
        }
      } else {
        toast.error(
          `Server Error: ${error.response?.status || ''} - ${error.response?.data?.title || 'Validation error'}`
        );
      }
    }
  
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDropdownOptions();
    loadVendorLoginMaintenances(currentPage, { ...searchFilters});
  }, [currentPage, searchFilters]);
  useEffect(() => {
    if (getViewOptions) {
      loadVendorLoginMaintenances();
    }
    // eslint-disable-next-line
  }, [getViewOptions]);
  return (
    <div className="container mt-2">
    {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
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
             {/* Header with filter + add */}
       <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
         <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
         </div>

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
          {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
          {canAdd && (
          <PrimaryButton onClick={async () => { 
            setSelectedRow(null); 
            setSelectedUserName(null);
            await loadAddViewDropdownOptions();
            setDrawerOpen(true); 
          }}>
            Add
          </PrimaryButton>
          )}
        </div>
      </Box>

      {/* Advanced Filter Section */}
      {showSearchForm && (
        <ConfigSearchAdvanceForm
          fields={[
            // { name: "department", label: "Department", placeholder: "Select Department", type: "dropdown", options: departmentOptions },
            { name: "userName", label: "User Name", placeholder: "Select User Name", type: "dropdown", options: userNameOptions },
            { name: "loginName", label: "Login Name", placeholder: "Enter Login Name" }
          ]}
          searchFilters={searchFilters}
          onSearch={(filters) => {
            setSearchFilters(filters);
            setCurrentPage(1);
            loadVendorLoginMaintenances(1, filters);
          }}
          onClearFilters={() => {
            setSearchFilters({});
            setCurrentPage(1);
            loadVendorLoginMaintenances(1, {});
          }}
          onClose={() => setShowSearchForm(false)}
        />
      )}

      {/* Table */}
      {getViewOptions && (
      <ConfigCrudTable columns={config.tableColumns} data={data} />
      )}
      {/* Drawer Form */}
      <DrawerForm
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
              Vendor Login Maintenance Details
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
                 userName: selectedRow ? selectedRow.userName : selectedUserName,
                 loginName: e.target.loginName?.value || '',
                 password: e.target.password?.value || '',
                 confirmPassword: e.target.confirmPassword?.value || '',
                 employeeID: selectedRow?.employeeID
               };
               handleSave(formData);
             }}>
              {/* Save Button */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
                {((!selectedRow && canAdd) || (selectedRow && canEdit)) && (
                  <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
                    Save
                  </PrimaryButton>
                )}
                {selectedRow && canEdit ? (
                  <PrimaryButton type="button" disabled={loading} onClick={handleToggleActiveLogin} style={{ padding: "8px 24px", background: '#0078d4' }}>
                    {selectedRow.isActiveLogin ? 'Deactivate Login' : 'Activate Login'}
                  </PrimaryButton>
                ) : null}
              </div>
                             <div className="col-sm-12 text-end form-group">
                 <label className="form-label IM_label">
                   (<span style={{ color: "red" }}>*</span> Mandatory)
                 </label>
               </div>

                                 {/* User Name Row */}
                <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                      User Name <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Dropdown
                      placeholder="Select User Name"
                      options={userNameOptions}
                      selectedKey={selectedRow ? (selectedRow.userName || '').trim() : (selectedUserName || '')}
                      styles={{ 
                        root: { maxWidth: '100%' },
                        dropdown: { width: '100%' },
                        title: { 
                          maxWidth: '100%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }
                      }}
                      calloutProps={{
                        calloutMaxHeight: 320,
                        styles: { calloutMain: { maxWidth: 420 } }
                      }}
                      disabled={!!selectedRow} // Disable on edit
                      key={`vendor-username-dropdown-${selectedRow ? 'edit' : 'add'}-${selectedRow ? (selectedRow.userName || 'none') : (selectedUserName || 'none')}`}
                      onChange={(e, option) => {
                        if (!selectedRow) { // Only allow changes in add mode
                          // Handle empty key case (default option)
                          const selectedKey = option?.key === "" ? null : option?.key;
                          setSelectedUserName(selectedKey);
                        }
                      }}
                      onRenderTitle={(props) => {
                        const currentKey = (selectedRow ? selectedRow.userName : selectedUserName) || '';
                        if (!currentKey || currentKey === "") {
                          return <span style={{ display: 'inline-block', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Select User Name</span>;
                        }
                        const selectedOption = userNameOptions.find(opt => String(opt.key).trim().toLowerCase() === String(currentKey).trim().toLowerCase());
                        const titleText = selectedOption ? selectedOption.text : (props?.text || 'Select User Name');
                        return (
                          <span style={{ display: 'inline-block', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {titleText}
                          </span>
                        );
                      }}
                      onRenderOption={(optionProps) => {
                        if (!optionProps) return null;
                        return (
                          <div style={{ whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.3 }}>
                            {optionProps.text}
                          </div>
                        );
                      }}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                      Login Name <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      name="loginName"
                      defaultValue={selectedRow?.loginName || ''}
                      placeholder="Enter Login Name"
                      maxLength={50}
                      disabled={!!selectedRow} // Disable on edit
                      onInput={(e) => {
                        if (e.target.value.length > 50) {
                          e.target.value = e.target.value.slice(0, 50);
                        }
                      }}
                      style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

               {/* Password Row - Show on both Add and Edit */}
                <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                 <div style={{ flex: 1 }}>
                   <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                     Password <span style={{ color: 'red' }}>*</span>
                   </label>
                   <input
                     type="password"
                     name="password"
                     placeholder="Enter Password"
                     maxLength={50}
                     style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                   />
                 </div>
                 <div style={{ flex: 1 }}>
                   <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                     Confirm Password <span style={{ color: 'red' }}>*</span>
                   </label>
                   <input
                     type="password"
                     name="confirmPassword"
                     placeholder="Confirm Password"
                     maxLength={50}
                     style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                   />
                 </div>
               </div>
            </form>
          </div>
        }
        // historyContent={
        //   selectedRow ? (
        //     <InitiativeMaster_History
        //       auditType="VendorLoginMaintenance"
        //       refId={selectedRow?.employeeID}
        //     />
        //   ) : null
        // }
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

export default VendorLoginMaintenance;
