import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './UnlockUserConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import { PrimaryButton } from "@fluentui/react";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg"; // Assuming you have a red search icon for active filters
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";


const UnlockUser = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [loading, setLoading] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
// For Filter Section 
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [itemToUnlock, setItemToUnlock] = useState(null);
// Added by Madhuri.K for Role Access on 02 Sep 2025
const tagId = tagMappings["Unlock User"];
const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  // Helper function to extract only time portion from lockedDate
  const extractTimeFromDate = (dateString) => {
    if (!dateString) return null;
    
    try {
      // Handle ISO date string like "2025-05-04T18:30:00.000Z"
      if (typeof dateString === 'string' && dateString.includes('T')) {
        // Extract only the time part after 'T' (including timezone)
        const timePart = dateString.split('T')[1];
        return `T${timePart}`;
      }
      
      // If it's a Date object, convert to ISO and extract time
      if (dateString instanceof Date) {
        const isoString = dateString.toISOString();
        const timePart = isoString.split('T')[1];
        return `T${timePart}`;
      }
      
      return null;
    } catch (error) {
      console.error("Error extracting time from date:", error);
      return null;
    }
  };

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

  const handleUnlock = (row) => {
    setItemToUnlock(row);
    setShowUnlockModal(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  const confirmUnlock = async () => {
    if (!itemToUnlock) return;
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const currentUserName = userdata?.userName || "Admin";
    
    try {
      // Extract time portion from lockedDate if available
      const timeOnly = extractTimeFromDate(itemToUnlock.lockedDate || itemToUnlock.lastAttempts);
      
      // Get loginID and userName from selected row
      const loginID = itemToUnlock?.loginID;
      const userName = itemToUnlock?.loginName;

      // Normalize LoginIDs to a comma-separated string or empty string
      const loginIDsParam = Array.isArray(loginID)
        ? loginID.join(',')
        : (loginID === undefined || loginID === null ? '' : String(loginID));
      
      console.log("Selected row data:", itemToUnlock);
      console.log("LoginID from selected row:", loginID);
      console.log("UserName from selected row:", userName);
      console.log("LoginIDs parameter:", loginIDsParam);
      
      // Send LoginIDs as parameter
      const response = await AxiosInstance1.post('/api/SecurityMasters/PostUserUnlock', null, {
        params: {
          LoginIDs: loginIDsParam
        }
      });
      
      // OR use requestBody to send in POST body (alternative way):
      // const response = await AxiosInstance1.post('/api/SecurityMasters/PostUserUnlock', requestBody);
      
      if (response && (response.status === 200 || response.status === 201)) {
        const userName = itemToUnlock?.employeeName || itemToUnlock?.userName || itemToUnlock?.loginName || 'User';
        toast.success(`User "${userName}" unlocked successfully.`);
        setShowUnlockModal(false);
        setItemToUnlock(null);
        await loadUnlockUsers(); // Refresh the list
      } else {
        toast.error('Failed to unlock user');
      }
    } catch (error) {
      console.error("Error unlocking user:", error);
      toast.error('Error unlocking user');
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
        UnlockUserID: itemToDelete.priorityID,
        // UserName: userName,
      };
      
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      
      if (response && (response.status === 200 || response.status === 204)) {
        toast.success('Unlock User deleted successfully.');
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadUnlockUsers(); // Refresh the list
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
  // Filter section Added By Madhuri.K
  const loadUnlockUsers = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      // Format date filters to remove timezone information
      const formattedFilters = { ...filters };
      if (formattedFilters.lockedDate) {
        // Convert Date object to YYYY-MM-DD format
        if (formattedFilters.lockedDate instanceof Date) {
          const year = formattedFilters.lockedDate.getFullYear();
          const month = String(formattedFilters.lockedDate.getMonth() + 1).padStart(2, '0');
          const day = String(formattedFilters.lockedDate.getDate()).padStart(2, '0');
          formattedFilters.lockedDate = `${year}-${month}-${day}`;
        } else if (typeof formattedFilters.lockedDate === 'string' && formattedFilters.lockedDate.includes('T')) {
          // Extract only the date part if it's an ISO string
          formattedFilters.lockedDate = formattedFilters.lockedDate.split('T')[0];
        }
      }

      const params = { PageNumber: page, ...formattedFilters };
      const res = await AxiosInstance1.get(config.api.list, { params });

      const users = res.data?.users || [];
      const mapped = users.map(item => ({
        employeeName: item.employeeName,
        loginName: item.loginName,
        userName: item.userName,
        loginType: item.loginType,
        isLocked: item.isLocked ? "Yes" : "No",
        lastAttempts: item.lastAttempts,
        lockedDate: item.lockedDate || item.lastAttempts, // Use lockedDate if available, fallback to lastAttempts
        action: (
          <>
            <Tooltip title="Unlock User">
              <IconButton size="small" onClick={() => handleUnlock(item)}><LockOpenIcon fontSize="small" /></IconButton>
            </Tooltip>
          </>
  ),
}));
setData(mapped);

const pageInfo = res.data?.pagination?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

  
    } catch (error) {
      console.error("Error loading priorities", error);
      setData([]);
    }
  };


  
  // useEffect(() => {
  //   loadUnlockUsers();
  // }, [currentPage]);
  useEffect(() => {
    if (getViewOptions) {
      loadUnlockUsers();
    }
    // eslint-disable-next-line
  }, [currentPage, getViewOptions]);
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

        </div>
      </Box>
{/* Filter Section Start here */}
      {showSearchForm && (
  <ConfigSearchAdvanceForm
    fields={[
      { name: "userName", label: "User Name", placeholder: "Enter User Name" },
      { name: "loginName", label: "Login Name", placeholder: "Enter Login Name" },
      { 
        name: "isLocked", 
        label: "Is Locked", 
        type: "dropdown",
        placeholder: "Select Status",
        options: [
          { key: "true", text: "Yes" },
          { key: "false", text: "No" }
        ]
      },
      { name: "lockedDate", label: "Locked Date", type: "date", placeholder: "Select Date" }
    ]}
    searchFilters={searchFilters}
    onSearch={(filters) => {
      setSearchFilters(filters);
      // setShowSearchForm(false);
      setCurrentPage(1); // Reset to first page when filter is applied
      loadUnlockUsers(1, filters); // pass filters to API
    }}
    onClearFilters={() => {
      setSearchFilters({});
      setCurrentPage(1); // Reset to first page when filter is applied
      loadUnlockUsers(1, {});
    }}
    onClose={() => setShowSearchForm(false)}
  />
)}
{/* Filter Section Start here */}
       {/* Table Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
      <ConfigCrudTable columns={config.tableColumns} data={data} />
       {/* Table Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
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
        
        {/* Unlock Confirmation Dialog start here */}
        <Dialog
            hidden={!showUnlockModal}
            onDismiss={() => setShowUnlockModal(false)}
            dialogContentProps={{
              type: DialogType.normal,
              title: "Confirm Unlock",
              subText: `Are you sure you want to unlock user "${itemToUnlock?.employeeName || itemToUnlock?.userName}"?`,
            }}
          >
            <DialogFooter>
              <PrimaryButton text="Yes" onClick={confirmUnlock} />
              <PrimaryButton onClick={() => setShowUnlockModal(false)} text="No" />
            </DialogFooter>
          </Dialog>
        {/* Unlock Confirmation Dialog End here */}
    </div>
    </>
      )}
    </div>
  );
};

export default UnlockUser;