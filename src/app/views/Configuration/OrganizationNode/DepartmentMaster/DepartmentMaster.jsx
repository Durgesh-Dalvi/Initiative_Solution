import React, { useEffect, useState, useMemo } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './DepartmentMasterConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import Config_OrganizationHistoryTable from "app/hooks/CRUD/Config_OrganizationHistoryTable";
// import Config_DepartmentMasterHistoryTable from "app/hooks/CRUD/Config_DepartmentMasterHistoryTable";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg"; // Assuming you have a red search icon for active filters
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 03 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const DepartmentMaster = () => {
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
  // Function to check if any filters are currently applied
  // Added by Madhuri.K for Role Access on 03 Sep 2025
  const tagId = tagMappings["Department Master"];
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
    // setSelectedRow(row);
    setSelectedRow({
      ...row,
      departmentCode: row.departmentCode, // map details to projectSizeUnit field 
      // departmentCode: row.departmentCode, // map projectSizeUnit to projectSizeUnit field
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  // const confirmDelete = async () => {
  //   if (!itemToDelete) return;
  //   setLoading(true);
  //   const userdata = JSON.parse(sessionStorage.getItem("user"));
  //   const userName = userdata?.userName || "Admin";
    
  //   try {
  //     const params = {
  //       DepartmentID: itemToDelete.departmentID,
  //       UserName: userName,
  //     };  
      
  //     const response = await AxiosInstance1.delete(config.api.delete, { params });
      
  //     if (response && (response.status === 200 || response.status === 204)) {
  //       toast.success('Department deleted successfully.');
  //       setShowDeleteModal(false);
  //       setItemToDelete(null);
  //       await loadDepartmentMasters(); // Refresh the list
  //     } else {
  //       toast.error('Failed to delete record');
  //     }
  //   } catch (error) {
  //     console.error("Error deleting record:", error);
  //     toast.error('Error deleting record');
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // Filter section Added By Madhuri.K
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
  
    try {
      const params = {
        DepartmentID: itemToDelete.departmentID,
        UserName: userName,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
  
      if (response && (response.status === 200 || response.status === 204)) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
  
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("cannot be deleted")) {
            toast.error(resultMessage); // Show exact API error
            setShowDeleteModal(false);
          } else {
            toast.success(resultMessage); // Success from API
            setShowDeleteModal(false);
            setItemToDelete(null);
            await loadDepartmentMasters();
          }
        } else {
          toast.success("Department deleted successfully.");
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadDepartmentMasters();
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
  
  const loadDepartmentMasters = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNO: page, UserName: userName, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });
      // const res = await AxiosInstance1.get(config.api.list, {
      //   params: { PageNO: page, UserName: userName, ...filters }
      // });
  
      const departments = res.data?.data || [];
      const mapped = departments.map(item => ({
        DepartmentName: item.department,
        departmentCode: item.departmentCode, 
        action: (
          <>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            </Tooltip>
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

      // 🔧 FIXED LINE
      // const pageInfo = res.data?.PaginationEntity?.[0] || {}; // <-- updated key name
      
      const pageInfo = res.data?.paginationEntities?.[0] || {};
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
const handleSave = async (formData) => {
    if (!formData.departmentCode || formData.departmentCode.trim() === '') {
      toast.error('Short Name should not be left blank');
      return;
    }
    if (!formData.department || formData.department.trim() === '') {
      toast.error('Department should not be left blank');
      return;
    }
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
  
    try {
      let response;
      if (selectedRow && selectedRow.departmentID) {
        const params = {
          DepartmentID: selectedRow.departmentID,
          DepartmentName: formData.department,
          DepartmentCode: formData.departmentCode,
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        const params = {
          DepartmentName: formData.department,
          DepartmentCode: formData.departmentCode,
          UserName: userName,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
  
      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
  
        // if (resultMessage) {
        //   if (resultMessage.toLowerCase().includes("already exists")) {
        //     toast.error(resultMessage); // show API message like "Short Name already exists"
        //   } else {
        //     toast.success(resultMessage); // show API success if any
        //     setDrawerOpen(false);
        //     setSelectedRow(null);
        //     await loadDepartmentMasters();
        //   }
        // } 
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("already exists")) {
            toast.error(resultMessage); // show API message like "Short Name already exists"
          } else if (resultMessage.toLowerCase().includes("inserted")) {
            toast.success("Department Created Successfully");
            setDrawerOpen(false);
            setSelectedRow(null);
            await loadDepartmentMasters();
          } else if (resultMessage.toLowerCase().includes("updated")) {
            toast.success("Department Updated Successfully");
            setDrawerOpen(false);
            setSelectedRow(null);
            await loadDepartmentMasters();
          } else {
            toast.success(resultMessage); // fallback for any other API success
            setDrawerOpen(false);
            setSelectedRow(null);
            await loadDepartmentMasters();
          }
        } else {
          toast.success(selectedRow ? 'Department Updated Successfully' : 'Department Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadDepartmentMasters();
        }
        
        //   else {
        //   toast.success(selectedRow ? 'Department Updated Successfully' : 'Department Saved Successfully');
        //   setDrawerOpen(false);
        //   setSelectedRow(null);
        //   await loadDepartmentMasters();
        // }
      } else {
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error(
        error.response?.data?.data?.ResultModel?.[0]?.result ||
        `Server Error: ${error.response?.status || ''}`
      );
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (getViewOptions) {
      loadDepartmentMasters();
    }
  }, [currentPage, getViewOptions]);

  // Memoize the history content to prevent unnecessary re-renders and excessive API calls
  const historyContent = useMemo(() => {
    if (!selectedRow) return null;
    
    return (
      <Config_OrganizationHistoryTable
        auditType="DepartmentMaster"
        refId={selectedRow?.departmentID}
      />
    );
  }, [selectedRow?.departmentID]);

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
        {canAdd && (
          <PrimaryButton onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
          Add
        </PrimaryButton>
        )}
        </div>
      </Box>
{/* Filter Section Start here */}
      {showSearchForm && (
  <ConfigSearchAdvanceForm
    fields={[
      { name: "departmentCode", label: "Short Name", placeholder: "Enter Short Name" },
      // { name: "department", label: "Department", placeholder: "Enter Department" },
      { name: "department", label: "Department", placeholder: "Enter Department" }
    ]}
    searchFilters={searchFilters}
    onSearch={(filters) => {
      setSearchFilters(filters);
      // setShowSearchForm(false);
      setCurrentPage(1); // Reset to first page when filter is applied
      loadDepartmentMasters(1, filters); // pass filters to API
    }}
    onClearFilters={() => {
      setSearchFilters({});
      setCurrentPage(1); // Reset to first page when filter is applied
      loadDepartmentMasters(1, {});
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
        // title={selectedRow ? "Edit DepartmentMaster" : "Add DepartmentMaster"}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
            Department Details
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
              { name: "departmentCode",
                //  label: "Short Name",
                label: (
                  <span>
                    Short Name <span style={{ color: "red" }}>*</span>
                  </span>
                ), placeholder: "Enter Short Name",
                maxLength: 20,
                onInput: (e) => {
                  if (e.target.value.length > 20) {
                    e.target.value = e.target.value.slice(0, 20);
                  }
                }
              },
              // { name: "department", label: "Department", placeholder: "Enter Department" },
              // { name: "department", label: "Department", placeholder: "Enter Department" },
              { name: "department",
                //  label: "Short Name",
                label: (
                  <span>
                    Department <span style={{ color: "red" }}>*</span>
                  </span>
                ), placeholder: "Enter Department",
                maxLength: 50,
                onInput: (e) => {
                  if (e.target.value.length > 50) {
                    e.target.value = e.target.value.slice(0, 50);
                  }
                }
               },
            ]}
            initialValues={{
              departmentCode: selectedRow?.departmentCode || '',  // Map to the correct field name
              department: selectedRow?.department || '',
              departmentID: selectedRow?.departmentID
            }}
            onSubmit={handleSave}
            loading={loading}
            submitLabel="Save"
            isEdit={!!selectedRow}    // Added by Madhuri.K for Role Access on 03 Sep 2025
            canAdd={canAdd}       // Added by Madhuri.K for Role Access on 03 Sep 2025
            canEdit={canEdit}     // Added by Madhuri.K for Role Access on 03 Sep 2025
          />
        }
        historyContent={historyContent}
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

export default DepartmentMaster;