import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './UserLoginMaintenanceConfig';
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

const UserLoginMaintenance = () => {
  const [currentPage, setCurrentPage] = useState(1); 
  const [departmentFilter, setDepartmentFilter] = useState("");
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
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [userNameOptions, setUserNameOptions] = useState([]);
  const [selectedUserName, setSelectedUserName] = useState(null);
  const [loginName, setLoginName] = useState(null);
  const [loginID, setLoginID] = useState(null);
  
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["User Login Maintenance"];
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
    loadUserLoginMaintenances(newPage, { ...searchFilters, topDepartment: departmentFilter });
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    loadUserLoginMaintenances(newPage, { ...searchFilters, topDepartment: departmentFilter });
  };

  const handleEdit = async (row) => {
    console.log("Edit row data:", row);
    console.log("User Name from API:", row.userName);
    console.log("Available User Name options:", userNameOptions);
    
    // Load filter/edit view dropdown options for edit
    await loadDropdownOptions();
    
    //  Match approvePercentage with dropdown key
    const matchedOption = percentageOptions.find(
      opt => String(opt.key) === String(row.approvePercentage)
    );

    setSelectedRow({
      ...row,
      employeeID: row.employeeID,
      resourceApproach: row.resourceApproach,
      isActive: row.isActive ? 'Yes' : 'No',
    });
    
    // Set the selected user name for edit mode
    setSelectedUserName(row.userName);
    setLoginName(row.loginName);
    setLoginID(row.loginID);
    setDrawerOpen(true);
  };

  // Load dropdown options for Department and User Name (for Filter and Edit views)
  const loadDropdownOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;

      // Load Department options
      const deptResponse = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { 
          userID: userID,
          FieldName: "department_user_login"
        }
      });
      
      const deptList = deptResponse.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mappedDeptOptions = deptList.map(item => ({
        key: item.id,
        text: item.name
      }));
      setDepartmentOptions(mappedDeptOptions);

      // Load User Name options for Filter and Edit views using filter_username_ULM
      const userNameResponse = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { 
          userID: userID,
          FieldName: "filter_username_ULM"
        }
      });
      
      const userNameList = userNameResponse.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mappedUserNameOptions = userNameList.map(item => ({
        key: item.name, // Use name as key instead of id
        text: item.name
      }));
      
      // Add default "Select User Name" option as first item
      const optionsWithDefault = [
        { key: "", text: "Select User Name" },
        ...mappedUserNameOptions
      ];
      
      console.log("User Name options loaded for Filter/Edit:", optionsWithDefault);
      setUserNameOptions(optionsWithDefault);

    } catch (error) {
      console.error("Error loading dropdown options:", error);
    }
  };

  // Load dropdown options for Add view
  const loadAddViewDropdownOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;

      // Load User Name options for Add view using add_user_login
      const userNameResponse = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { 
          userID: userID,
          FieldName: "add_user_login"
        }
      });
      
      const userNameList = userNameResponse.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mappedUserNameOptions = userNameList.map(item => ({
        key: item.name, // Use name as key instead of id
        text: item.name
      }));
      
      // Add default "Select User Name" option as first item
      const optionsWithDefault = [
        { key: "", text: "Select User Name" },
        ...mappedUserNameOptions
      ];
      
      console.log("User Name options loaded for Add view:", optionsWithDefault);
      setUserNameOptions(optionsWithDefault);

    } catch (error) {
      console.error("Error loading add view dropdown options:", error);
    }
  };

  const loadUserLoginMaintenances = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";
      const employeeId = userdata?.employeeId || 0;
  
      // Prepare parameters according to API specification
      const params = { 
        PageNo: page,
        PageSize: 5, // Set default page size
        ...filters 
      };
  
      // Map filter parameters to API expected names
      if (filters.loginID) params.LoginID = filters.loginID;
      if (filters.loginName) params.LoginName = filters.loginName;
      if (filters.userName) params.UserName = filters.userName;
      if (filters.roleID) params.RoleID = filters.roleID;
      if (filters.departmentID) params.DepartmentID = filters.departmentID;
      if (filters.topDepartment) params.topDepartmentID = filters.topDepartment;
      if (filters.isActive) params.IsActiveLogin = filters.isActive === "true" ? true : false;
  
      const res = await AxiosInstance1.get(config.api.list, { params });
  
      const UserLoginMaintenanceDefinitions = res.data?.data || [];
      const mapped = UserLoginMaintenanceDefinitions.map(item => {
        
        
        return {
          ...item,
          department: item.department,
          userName: item.userName,
          loginName: item.loginName,
          role: item.role,
          isActive: item.isActive === true ? 'Yes' : 'No',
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
        await loadUserLoginMaintenances(currentPage, { ...searchFilters, topDepartment: departmentFilter });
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

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    
    try {
      const params = {
        LoginID: itemToDelete.loginID,
        UserName: userName,
      };
      
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      
      console.log("Delete API Response:", response);
      console.log("Response Status:", response?.status);
      console.log("Response Data:", response?.data);
      
      if (response && (response.status === 200 || response.status === 204)) {
        // Check if the response contains administrator restriction message
        const responseData = response.data;
        console.log("Response Data Message:", responseData?.message);
        
        if (responseData && responseData.message && responseData.message.includes("administrator")) {
          console.log("Found administrator restriction in response");
          toast.error(responseData.message);
          setShowDeleteModal(false);
        } else {
          console.log("No administrator restriction found, showing success message");
          toast.success('User Login deleted successfully.');
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadUserLoginMaintenances(); // Refresh the list
        }
      } else {
        console.log("Delete failed with status:", response?.status);
        toast.error('Failed to delete record');
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      
      // Extract and display the exact message from API response
      let errorMessage = '';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.Message) {
        errorMessage = error.response.data.Message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.Error) {
        errorMessage = error.response.data.Error;
      } else if (error.response?.data?.data?.message) {
        errorMessage = error.response.data.data.message;
      } else if (error.response?.data?.data?.Message) {
        errorMessage = error.response.data.data.Message;
      } else if (error.response?.data?.result) {
        errorMessage = error.response.data.result;
      } else if (error.response?.data?.Result) {
        errorMessage = error.response.data.Result;
      }
      
      // Display the exact message from API response
      if (errorMessage && errorMessage.trim() !== '') {
        toast.error(errorMessage);
      } else {
        // Fallback message if no specific message found
        toast.error("You cannot delete selected login as their role is administrator.");
      }
    } finally {
      setLoading(false);
    }
  };
const handleSave = async (formData) => {
    // Validation for required fields
    if (!formData.userName || formData.userName.trim() === '' || formData.userName === '') {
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
    if (formData.password.length < 6) {
      toast.error('The password should have atleast six characters.');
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
           LoginID: selectedRow.loginID,
           UserName: formData.userName,
           Password: formData.password,
           ConfirmPassword: formData.confirmPassword,
         };
         response = await AxiosInstance1.put(config.api.edit, null, { params });
       } else {
         // ✅ ADD (POST)
         const params = {
           EmployeeID: formData.employeeID || 0, // Use employeeID from form or default to 0
           LoginName: formData.loginName,
           CreatedBy: userName,
           Password: formData.password,
           ConfirmPassword: formData.confirmPassword,
         };
         response = await AxiosInstance1.post(config.api.add, null, { params });
       }

      if (response && (response.status === 200 || response.status === 201)) {
        // Extract result from different possible API shapes
        const apiResult =
          response.data?.data?.Result?.[0]?.result ||
          response.data?.Result?.[0]?.result ||
          response.data?.data?.[0]?.result ||
          response.data?.message;   // ✅ catch {"message":"'Login Name' already exists."}
        
        // License limit message handling
        const serverMessage = response.data?.message;
        if (serverMessage && (serverMessage.toLowerCase().includes('license') || serverMessage.toLowerCase().includes('exceeded'))) {
          toast.error(serverMessage);
          setLoading(false);
          return;
        }

        if (apiResult && apiResult.toLowerCase().includes("already exists")) {
          toast.error(apiResult);   // 🔴 show in red
        } else {
          toast.success(
            selectedRow
              ? "User Login Updated Successfully"
              : "User Login Saved Successfully"
          );
                     setDrawerOpen(false);
           setSelectedRow(null);
           setSelectedUserName(null);
           await loadUserLoginMaintenances();
        }
      } else {
        toast.error("Unexpected response from server");
      }  
      
    } 
   catch (error) {
    console.error("Error saving data:", error);
  
    const serverMsg = error.response?.data?.message || "";
  
      if (serverMsg) {
    if (serverMsg.includes("Old Passowrd") && serverMsg.includes("New Passoword")) {
          // 🔴 specific case for old/new password same
      toast.error("The 'Old Password' and 'New Password' fields should not be same.");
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
    if (getViewOptions) {
      loadDropdownOptions(); // Load filter/edit view options
      loadUserLoginMaintenances(currentPage, { ...searchFilters, topDepartment: departmentFilter });
    }
    // eslint-disable-next-line
  }, [currentPage, departmentFilter, searchFilters, getViewOptions]);

  // Load dropdown options when component mounts
  useEffect(() => {
    if (getViewOptions) {
      loadDropdownOptions();
    }
  }, [getViewOptions]);

  // Debug selectedUserName state changes
  useEffect(() => {
    console.log("selectedUserName state changed:", selectedUserName);
  }, [selectedUserName]);
  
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
             {/* Header with filter + add */}
       <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
         <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
           <div className='row'>
             <div className='col-sm-3 mt-2'>
               <label className='form-label'>Department</label>
             </div>
             <div className='col-sm-8'>
               <Dropdown
                 placeholder="Select Department"
                 selectedKey={departmentFilter}
                 options={[
                   { key: "", text: "Select Department" },
                   ...departmentOptions
                 ]}
                 styles={{ dropdown: { width: 210 } }}
                 onChange={(event, option) => {
                   setDepartmentFilter(option.key);
                   setCurrentPage(1);
                   // 🔹 Call API with ONLY top filter, without touching searchFilters
                   loadUserLoginMaintenances(1, { ...searchFilters, topDepartment: option.key });
                 }}
               />
             </div>
           </div>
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
          {canAdd && (
            <PrimaryButton onClick={async () => { 
              console.log("Add button clicked - resetting form state");
              setSelectedRow(null); 
              setSelectedUserName(null);
              setLoginName(null);
              setLoginID(null);
              // Load add view dropdown options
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
            { name: "topDepartment", label: "Department", placeholder: "Select Department", type: "dropdown", options: departmentOptions },
            { name: "userName", label: "User Name", placeholder: "Select User Name", type: "dropdown", options: userNameOptions },
            { name: "loginName", label: "Login Name", placeholder: "Enter Login Name" },
            // { name: "loginID", label: "Login ID", placeholder: "Enter Login ID" },
            // { name: "roleID", label: "Role ID", placeholder: "Enter Role ID" },
            // { name: "departmentID", label: "Department ID", placeholder: "Enter Department ID" },
            { name: "isActive", label: "Is Active", placeholder: "Select Status", type: "dropdown", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]}
          ]}
          searchFilters={searchFilters}
          onSearch={(filters) => {
            setSearchFilters(filters);
            setCurrentPage(1);
            loadUserLoginMaintenances(1, filters);
          }}
          onClearFilters={() => {
            setSearchFilters({});
            setCurrentPage(1);
            // Preserve the top department filter when clearing search filters
            loadUserLoginMaintenances(1, { topDepartment: departmentFilter });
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
        onClose={() => {
          console.log("Drawer closing - resetting form state");
          setDrawerOpen(false);
          setSelectedRow(null);
          setSelectedUserName(null);
          setLoginName(null);
          setLoginID(null);
        }}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
              User Login Maintenance Details
            </Typography>
            <Tooltip title="Close">
              <IconButton onClick={() => {
                console.log("Close button clicked - resetting form state");
                setDrawerOpen(false);
                setSelectedRow(null);
                setSelectedUserName(null);
                setLoginName(null);
                setLoginID(null);
              }} sx={{ position: "absolute", top: 8, right: 8 }}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        }
        detailsContent={
          <div style={{ padding: '20px' }}>
                         <form onSubmit={(e) => {
               e.preventDefault();
              console.log("Form submit - selectedRow:", selectedRow);
              console.log("Form submit - selectedUserName:", selectedUserName);
               const formData = {
                 userName: selectedRow ? selectedRow.userName : selectedUserName,
                 loginName: e.target.loginName?.value || '',
                 password: e.target.password?.value || '',
                 confirmPassword: e.target.confirmPassword?.value || '',
                 employeeID: selectedRow?.employeeID
               };
              
              console.log("Form submission - selectedRow:", selectedRow);
              console.log("Form submission - selectedUserName:", selectedUserName);
              console.log("Form submission - isAddMode:", !selectedRow);
              console.log("Form data being submitted:", formData);
               handleSave(formData);
             }}>
              {/* Save Button */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                {(selectedRow && canEdit) || (!selectedRow && canAdd) ? (
                <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
                  Save
                </PrimaryButton>
                ) : null}
                {/* Activate/Deactivate Button - shown only in Edit mode */}
                {selectedRow && canEdit ? (
                  <PrimaryButton type="button" disabled={loading} onClick={handleToggleActiveLogin} style={{ padding: "8px 24px", background: selectedRow.isActiveLogin ? '#0078d4' : '#0078d4' }}>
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
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                      User Name <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Dropdown
                      placeholder="Select User Name"
                      options={userNameOptions}
                      selectedKey={selectedRow ? selectedRow.userName : selectedUserName}
                      styles={{ dropdown: { width: "100%" } }}
                      disabled={!!selectedRow} // Disable on edit
                      key={`username-dropdown-${selectedRow ? 'edit' : 'add'}-${selectedUserName || 'none'}`}
                      onChange={(e, option) => {
                        console.log("Dropdown onChange triggered:", option);
                        console.log("Option key:", option?.key);
                        console.log("Option text:", option?.text);
                        if (!selectedRow) { // Only allow changes in add mode
                          // Handle empty key case (default option)
                          const selectedKey = option?.key === "" ? null : option?.key;
                          setSelectedUserName(selectedKey);
                          console.log("Selected user name set to:", selectedKey);
                        }
                      }}
                      onRenderOption={(props) => {
                        console.log("Dropdown option being rendered:", props);
                        return <span>{props.text}</span>;
                      }}
                      onRenderTitle={(props) => {
                        console.log("Dropdown title being rendered:", props);
                        console.log("Selected key:", selectedRow ? selectedRow.userName : selectedUserName);
                        console.log("Available options:", userNameOptions);
                        console.log("Current selectedUserName state:", selectedUserName);
                        
                        // Find the selected option to display
                        const currentKey = selectedRow ? selectedRow.userName : selectedUserName;
                        const selectedOption = userNameOptions.find(opt => opt.key === currentKey);
                        console.log("Selected option found:", selectedOption);
                        
                        // If no selection or empty key, show default text
                        if (!currentKey || currentKey === "") {
                          return <span>Select User Name</span>;
                        }
                        
                        return <span>{selectedOption ? selectedOption.text : (props.text || 'Select User Name')}</span>;
                      }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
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

export default UserLoginMaintenance;
