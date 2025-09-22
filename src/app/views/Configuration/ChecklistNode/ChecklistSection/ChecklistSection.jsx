import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ChecklistSectionConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import Config_ChecklistHistoryTable from "app/hooks/CRUD/Config_ChecklistHistoryTable";
// import Config_ChecklistItemHistoryTable from "app/hooks/CRUD/Config_ChecklistItemHistoryTable";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg"; // Assuming you have a red search icon for active filters
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const ChecklistItem = () => {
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
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Checklist Section"];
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
      description: row.description, // map details to projectSizeUnit field 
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
  //   const userName = userdata?.userName ;
    
  //   try {
  //     const params = {
  //       categoryId: itemToDelete.categoryId,
  //       UserName: userName,
  //     };  
      
  //     const response = await AxiosInstance1.delete(config.api.delete, { params });
      
  //     if (response && (response.status === 200 || response.status === 204)) {
  //       toast.success('Checklist Section deleted successfully.');
  //       setShowDeleteModal(false);
  //       setItemToDelete(null);
  //       await loadChecklistItems(); // Refresh the list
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
    const userName = userdata?.userName;
  
    try {
      const params = {
        categoryId: itemToDelete.categoryId,
        UserName: userName,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
  
      if (response && (response.status === 200 || response.status === 204)) {
        // ✅ Check if API returned a message inside ResultModel
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
  
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("cannot be deleted")) {
            toast.error(resultMessage); // show as error
          } else {
            toast.success(resultMessage); // show as success
          }
        } else {
          toast.success("Checklist Section deleted successfully.");
        }
  
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadChecklistItems(); // Refresh the list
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
  
  const loadChecklistItems = async (page = currentPage, filters = searchFilters) => {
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
        description: item.description,
        categoryCode: item.categoryCode, 
        orderNo: item.orderNo, 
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
    // Validation: Check if ChecklistItem is empty
    if (!formData.categoryCode || formData.categoryCode.trim() === '') {
      toast.error('Section Code should not be left blank');
      return; // Stop execution if validation fails
    }
    if (!formData.orderNo || formData.orderNo === '') {
      toast.error('Order Number should not be left blank');
      return; // Stop execution if validation fails
    }
    if (!formData.description || formData.description.trim() === '') {
      toast.error('Description should not be left blank');
      return; // Stop execution if validation fails
    }
    // Validation: Check if Order Number is numeric and positive
    const orderNoValue = Number(formData.orderNo);
    if (isNaN(orderNoValue) || !Number.isInteger(orderNoValue)) {
      toast.error('Order Number should be a numeric value');
      return; // Stop execution if validation fails
    }
    if (orderNoValue <= 0) {
      toast.error('Order Number should be a positive value');
      return; // Stop execution if validation fails
    }
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);
    
    try {
      let response;
      if (selectedRow && selectedRow.categoryId) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          categoryId: selectedRow.categoryId,
          Description: formData.description,
          CategoryCode: formData.categoryCode,    
          OrderNo: formData.orderNo,
          ModifiedBy: userName,
        };
        console.log("PUT params for edit:", params);
        response = await AxiosInstance1.put(config.api.edit, null, {
          params: params
        });
        console.log("PUT response:", response);
      } else {
        // Add - Use POST endpoint with query parameters
        const params = {
          Description: formData.description,
          CategoryCode: formData.categoryCode,
          OrderNo: formData.orderNo,
          CreatedBy: userName,
        };
        console.log("POST params for add:", params);
        response = await AxiosInstance1.post(config.api.add, null, {
          params: params
        });
        console.log("POST response:", response);
      }
  
      // Handle response - Check for successful response
      console.log("Full response object:", response);
      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
      
        if (resultMessage && resultMessage.includes("already exists")) {
          // Check for specific field that already exists
          if (resultMessage.toLowerCase().includes("description")) {
            toast.error("Description already exists.");
          } else if (resultMessage.toLowerCase().includes("section code") || resultMessage.toLowerCase().includes("categoryCode")) {
            toast.error("Section Code already exists.");
          } else if (resultMessage.toLowerCase().includes("order number") || resultMessage.toLowerCase().includes("orderNo")) {
            toast.error("Order Number already exists.");
          } else {
            toast.error("Section Code already exists.");
          }
        } else {
          toast.success(selectedRow ? 'Checklist Section Updated Successfully' : 'Checklist section Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          // Preserve current filters and page when refreshing after save
          await loadChecklistItems(currentPage, { ...searchFilters });
        }
      }
      else {
        console.log("Unexpected response status:", response?.status);
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      console.error("Error response:", error.response);
      console.error("Error message:", error.message);
      
      // More detailed error handling
      if (error.response) {
        // Server responded with error status
        console.error("Error response data:", error.response.data);
        toast.error(`Server Error: ${error.response.status} - ${error.response.data?.title || 'Validation error'}`);
      } else if (error.request) {
        // Request was made but no response received
        toast.error('Network Error: No response from server');
      } else {
        // Something else happened
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (getViewOptions) {
      loadChecklistItems();
    }
  }, [currentPage, getViewOptions]);

  return (
    <div className="p-3">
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
      { name: "description", label: "Description", placeholder: "Enter Description", type:"textarea" },
      { name: "categoryCode", label: "Section Code", placeholder: "Enter Section Code" },
      { name: "orderNo", label: "Order Number", placeholder: "Enter Order Number", type: "number", min: "1" }
    ]}
    searchFilters={searchFilters}
    onSearch={(filters) => {
      setSearchFilters(filters);
      // setShowSearchForm(false);
      setCurrentPage(1); // Reset to first page when filter is applied
      loadChecklistItems(1, filters); // pass filters to API
    }}
    onClearFilters={() => {
      setSearchFilters({});
      setCurrentPage(1); // Reset to first page when filter is applied
      loadChecklistItems(1, {});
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
        // title={selectedRow ? "Edit ChecklistItem" : "Add ChecklistItem"}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
            Checklist Section Details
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
              { name: "categoryCode",
                //  label: "Short Name",
                label: (
                  <span>
                    Section Code <span style={{ color: "red" }}>*</span>
                  </span>
                ), placeholder: "Enter Section Code",
                maxLength: 25,
                onInput: (e) => {
                  if (e.target.value.length > 25) {
                    e.target.value = e.target.value.slice(0, 25);
                  }
                }
               },
               {
                name: "orderNo",
                label: (
                  <span>
                    Order Number <span style={{ color: "red" }}>*</span>
                  </span>
                ),
                placeholder: "Enter Order Number",
                type: "text",
                maxLength: 8,
                onInput: (e) => {
                  let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                  numericValue = numericValue.slice(0, 8); // Limit to 8 digits
              
                  // Prevent only "0" as input
                  if (numericValue === "0") {
                    numericValue = "";
                  }
              
                  e.target.value = numericValue;
                }
              },
              
              { name: "description",
                //  label: "Short Name",
                label: (
                  <span>
                    Description <span style={{ color: "red" }}>*</span>
                  </span>
                ), placeholder: "Enter Description", type:"textarea",
                maxLength: 255,
                onInput: (e) => {
                  if (e.target.value.length > 255) {
                    e.target.value = e.target.value.slice(0, 255);
                  }
                }
              },

            ]}
            initialValues={{
              description: selectedRow?.description || '',  // Map to the correct field name
              categoryCode: selectedRow?.categoryCode || '',
              orderNo: selectedRow?.orderNo || '',
              categoryId: selectedRow?.categoryId
            }}
            onSubmit={handleSave}
            loading={loading}
            submitLabel="Save"
            columns={2}
            isEdit={!!selectedRow}    // Added by Madhuri.K for Role Access on 03 Sep 2025
            canAdd={canAdd}       // Added by Madhuri.K for Role Access on 03 Sep 2025
            canEdit={canEdit}     // Added by Madhuri.K for Role Access on 03 Sep 2025
          />
        }
        historyContent={
          selectedRow ? (
            <Config_ChecklistHistoryTable
              auditType="ChecklistSection"
              refId={selectedRow?.categoryId}
            />
          ) : null
        }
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
export default ChecklistItem;