import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './CurrencyConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import GeneralInfo_History from "app/hooks/CRUD/GeneralInfo_History";
// import Config_CurrencyHistoryTable from "app/hooks/CRUD/Config_CurrencyHistoryTable";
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
const Currency = () => {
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
      const tagId = tagMappings["Currency"];
      const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
      const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
      const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
      const hasAnyPermission = canAdd || canEdit || canDelete || canView;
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

  const handleEdit = (row) => {
    // setSelectedRow(row);
    setSelectedRow({
      ...row,
      currencyCode: row.currencyCode,
      currencyName: row.currencyName,
      currencySymbol: row.currencySymbol,
      conversionRate: row.conversionRate,
      majorCurrencyUnit: row.majorCurrencyUnit,
      minorCurrencyUnit: row.minorCurrencyUnit,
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
  //   const employeeId = userdata?.employeeId || "60";
  
  //   try {
  //     const params = {
  //       ID: itemToDelete.currencyID,
  //       logID: employeeId,
  //     };
  
  //     const response = await AxiosInstance1.delete(config.api.delete, { params });
  
  //     if (response?.status === 200 || response?.status === 204) {
  //       // ✅ Extract message from API
  //       const resultMessage =
  //         response.data?.data?.ResultModel?.[0]?.result || "";
  
  //         if (resultMessage && resultMessage.toLowerCase().includes("cannot be deleted")) {
  //           // 🔹 Customize the message instead of showing raw API text
  //           toast.error("This Currency is already in use and cannot be deleted.");
  //         setShowDeleteModal(false);
  //       } else {
  //         toast.success("Currency deleted successfully.");
  //         setShowDeleteModal(false);
  //         setItemToDelete(null);
  //         await loadCurrencys();
  //       }
  //     } else {
  //       toast.error("Failed to delete record");
  //     }
  //   } catch (error) {
  //     console.error("Error deleting record:", error);
  //     toast.error(
  //       error.response?.data?.data?.ResultModel?.[0]?.result ||
  //       "Error deleting record"
  //     );
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  
  // Filter section Added By Madhuri.K
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId || "60";
  
    try {
      const params = {
        ID: itemToDelete.currencyID,
        logID: employeeId,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
  
      if (response?.status === 200 || response?.status === 204) {
        const resultMessage =
          response.data?.data?.ResultModel?.[0]?.result || "";
  
        if (resultMessage && resultMessage.toLowerCase().includes("cannot be deleted")) {
          // 🔹 Use selected currencyCode in the toast
          toast.error(
            `Currency '${itemToDelete.currencyName}' is in use, and cannot be deleted.`
          );
          setShowDeleteModal(false);
        } else {
          toast.success("Currency deleted successfully.");
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadCurrencys();
        }
      } else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error(
        error.response?.data?.data?.ResultModel?.[0]?.result ||
        "Error deleting record"
      );
    } finally {
      setLoading(false);
    }
  };
  
  const loadCurrencys = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId || "unknown";

      const params = { PageNO: page, ID: employeeId, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });
      // const res = await AxiosInstance1.get(config.api.list, {
      //   params: { PageNO: page, UserName: employeeId, ...filters }
      // });
  
      const currencies = res.data?.data?.listCurrencyMaster || [];
      const mapped = currencies.map(item => ({
        currencyCode: item.currencyCode,
        currencyName: item.currencyName,
        currencySymbol: item.currencySymbol,
        conversionRate: item.conversionRate,
        majorCurrencyUnit: item.majorCurrencyUnit,
        minorCurrencyUnit: item.minorCurrencyUnit,
        action: (
          <>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
          </Tooltip>
          {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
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
      
      const pageInfo = res.data?.data?.listPaginationEntity?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

  
    } catch (error) {
      console.error("Error loading currencies", error);
      setData([]);
    }
  };

  const handleSave = async (formData) => {
    // Validation: Check if required fields are empty
    if (!formData.currencyCode || String(formData.currencyCode).trim() === '') {
      toast.error('Currency Code should not be left blank');
      return;
    }
    if (!formData.currencyName || String(formData.currencyName).trim() === '') {
      toast.error('Currency Name should not be left blank');
      return;
    }
    if (!formData.currencySymbol || String(formData.currencySymbol).trim() === '') {
      toast.error('Currency Symbol should not be left blank');
      return;
    }
    if (!formData.conversionRate || String(formData.conversionRate).trim() === '') {
      toast.error('Conversion Rate (Value Vs. Base Currency) should not be left blank');
      return;
    }
    if (!formData.majorCurrencyUnit || String(formData.majorCurrencyUnit).trim() === '') {
      toast.error('Major should not be left blank');
      return;
    }
    if (!formData.minorCurrencyUnit || String(formData.minorCurrencyUnit).trim() === '') {
      toast.error('Minor should not be left blank');
      return;
    }
    
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId || "60";
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);
    
    try {
      let response;
      if (selectedRow && selectedRow.currencyID) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          CurrencyID: selectedRow.currencyID,
          CurrencyCode: formData.currencyCode,
          CurrencyName: formData.currencyName,
          CurrencySymbol: formData.currencySymbol,
          ConversionRate: formData.conversionRate,
          MajorCurrencyUnit: formData.majorCurrencyUnit,
          MinorCurrencyUnit: formData.minorCurrencyUnit,
          logID: employeeId,
        };
        console.log("PUT params for edit:", params);
        response = await AxiosInstance1.put(config.api.edit, null, {
          params: params
        });
        console.log("PUT response:", response);
      } else {
        // Add - Use POST endpoint with query parameters
        const params = {
          CurrencyCode: formData.currencyCode,
          CurrencyName: formData.currencyName,
          CurrencySymbol: formData.currencySymbol,
          ConversionRate: formData.conversionRate,
          MajorCurrencyUnit: formData.majorCurrencyUnit,
          MinorCurrencyUnit: formData.minorCurrencyUnit,
          UserName: employeeId,
        };
        console.log("POST params for add:", params);
        response = await AxiosInstance1.post(config.api.add, null, {
          params: params
        });
        console.log("POST response:", response);
      }
  
console.log("Full response object:", response);

if (response && (response.status === 200 || response.status === 201)) {
  const resultMessage = response.data?.data?.ResultModel?.[0]?.result;

  if (resultMessage) {
    if (resultMessage.toLowerCase().includes("currency code")) {
      toast.error("Currency Code already exists.");
    } else if (resultMessage.toLowerCase().includes("currency name")) {
      toast.error("Currency Name already exists.");
    } else if (resultMessage.toLowerCase().includes("currency symbol")) {
      toast.error("Currency Symbol already exists.");
    } else if (resultMessage.toLowerCase().includes("already exists")) {
      toast.error("Currency already exists.");
    } else {
      toast.success(selectedRow ? "Currency Updated Successfully" : "Currency Saved Successfully");
      setDrawerOpen(false);
      setSelectedRow(null);
      await loadCurrencys();
    }
  } else {
    toast.success(selectedRow ? "Currency Updated Successfully" : "Currency Saved Successfully");
    setDrawerOpen(false);
    setSelectedRow(null);
    await loadCurrencys();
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
  
  // useEffect(() => {
  //   loadCurrencys();
  // }, [currentPage]);
  useEffect(() => {
    if (getViewOptions) {
      loadCurrencys();
    }
    // eslint-disable-next-line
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
              {/* Added by Madhuri.K for Role Access on 03 Sep 2025 */}
            {canAdd && (
        <PrimaryButton color="primary" onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
          Add
        </PrimaryButton>
        )}
        </div>
      </Box>
{/* Filter Section Start here */}
      {showSearchForm && (
  <ConfigSearchAdvanceForm
    fields={[
      { name: "currencyCode", label: "Currency Code", placeholder: "Enter Currency Code" },
      { name: "currencyName", label: "Currency Name", placeholder: "Enter Currency Name" },
      { name: "currencySymbol", label: "Currency Symbol", placeholder: "Enter Currency Symbol" },
      { name: "conversionRate", label: "Conversion Rate (Value Vs. Base Currency)", placeholder: "Enter Conversion Rate (Value Vs. Base Currency)" },
      { name: "majorCurrencyUnit", label: "Major", placeholder: "Enter Major" },
      { name: "minorCurrencyUnit", label: "Minor", placeholder: "Enter Minor" },
    ]}
    searchFilters={searchFilters}
    onSearch={(filters) => {
      setSearchFilters(filters);
      // setShowSearchForm(false);
      setCurrentPage(1); // Reset to first page when filter is applied
      loadCurrencys(1, filters); // pass filters to API
    }}
    onClearFilters={() => {
      setSearchFilters({});
      setCurrentPage(1); // Reset to first page when filter is applied
      loadCurrencys(1, {});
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
        // title={selectedRow ? "Edit Currency" : "Add Currency"}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
            Currency Details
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
              { 
                name: "currencyCode", 
                label: (
                  <span>
                    Currency Code <span style={{ color: "red" }}>*</span>
                  </span>
                ), 
                placeholder: "Enter Currency Code",
                maxLength: 20,
                onInput: (e) => {
                  if (e.target.value.length > 20) {
                    e.target.value = e.target.value.slice(0, 20);
                  }
                }
                
              },
              { 
                name: "currencyName", 
                label: (
                  <span>
                    Currency Name <span style={{ color: "red" }}>*</span>
                  </span>
                ), 
                placeholder: "Enter Currency Name",
                maxLength: 100,
                onInput: (e) => {
                  if (e.target.value.length > 100) {
                    e.target.value = e.target.value.slice(0, 100);
                  }
                }
                
              },
              { 
                name: "currencySymbol", 
                label: (
                  <span>
                    Currency Symbol <span style={{ color: "red" }}>*</span>
                  </span>
                ), 
                placeholder: "Enter Currency Symbol",
                maxLength: 10,
                onInput: (e) => {
                  if (e.target.value.length > 10) {
                    e.target.value = e.target.value.slice(0, 10);
                  }
                }
                
              },
              { 
                name: "conversionRate", 
                label: (
                  <span>
                    Conversion Rate (Value Vs. Base Currency) <span style={{ color: "red" }}>*</span>
                  </span>
                ), 
                placeholder: "Enter Conversion Rate (Value Vs. Base Currency)",
                maxLength: 8,
                onInput: (e) => {
                  // Allow numbers and decimal point
                  e.target.value = e.target.value.replace(/[^0-9.]/g, "");
                  // Prevent multiple decimal points
                  const parts = e.target.value.split('.');
                  if (parts.length > 2) {
                    e.target.value = parts[0] + '.' + parts.slice(1).join('');
                  }
                  // Limit length to 8
                  if (e.target.value.length > 8) {
                    e.target.value = e.target.value.slice(0, 8);
                  }
                },
                // Custom render function to handle zero values
                customRender: (value) => {
                  console.log("customRender called with value:", value, "type:", typeof value);
                  if (value === 0 || value === '0') {
                    return '0';
                  }
                  if (value !== null && value !== undefined && value !== '') {
                    return value;
                  }
                  return '';
                }
              },
              { 
                name: "majorCurrencyUnit", 
                label: (
                  <span>
                    Major <span style={{ color: "red" }}>*</span>
                  </span>
                ), 
                placeholder: "Enter Major",
                
                maxLength: 50,
                // onInput: (e) => {
                //   e.target.value = e.target.value.replace(/[^0-9]/g, "");
                //     // Limit length to 8
                //     if (e.target.value.length > 50) {
                //       e.target.value = e.target.value.slice(0, 50);
                //     }
                // }
                onInput: (e) => {
                  if (e.target.value.length > 50) {
                    e.target.value = e.target.value.slice(0, 50);
                  }
                }
                
              },
              { 
                name: "minorCurrencyUnit", 
                label: (
                  <span>
                    Minor <span style={{ color: "red" }}>*</span>
                  </span>
                ), 
                placeholder: "Enter Minor",
                maxLength: 50,
                // onInput: (e) => {
                //   e.target.value = e.target.value.replace(/[^0-9]/g, "");
                //     // Limit length to 8
                //     if (e.target.value.length > 50) {
                //       e.target.value = e.target.value.slice(0, 50);
                //     }
                // }
                onInput: (e) => {
                  if (e.target.value.length > 50) {
                    e.target.value = e.target.value.slice(0, 50);
                  }
                }
              },
            ]}
            initialValues={{
              currencyCode: selectedRow?.currencyCode || '',
              currencyName: selectedRow?.currencyName || '',
              currencySymbol: selectedRow?.currencySymbol || '',
              conversionRate: selectedRow?.conversionRate !== null && selectedRow?.conversionRate !== undefined ? selectedRow.conversionRate : '',
              majorCurrencyUnit: selectedRow?.majorCurrencyUnit || '',
              minorCurrencyUnit: selectedRow?.minorCurrencyUnit || '',
              currencyID: selectedRow?.currencyID
            }}
            onSubmit={handleSave}
            loading={loading}
            submitLabel="Save"
            columns={2}
            isEdit={!!selectedRow}    // Added by Madhuri.K for Role Access on 02 Sep 2025
            canAdd={canAdd}       // Added by Madhuri.K for Role Access on 02 Sep 2025
            canEdit={canEdit}     // Added by Madhuri.K for Role Access on 02 Sep 2025
          />
        }
        historyContent={
          selectedRow ? (
            <GeneralInfo_History
              auditType="Currency"
              refId={selectedRow?.currencyID}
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

export default Currency;