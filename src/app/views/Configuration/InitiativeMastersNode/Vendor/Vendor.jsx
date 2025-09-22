import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './VendorConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import VendorDrawerForm from './VendorDrawerForm';
import VendorTabContent from './VendorTabContent';

import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import InitiativeMaster_History from "app/hooks/CRUD/InitiativeMaster_History";
// import Config_VendorHistoryTable from "app/hooks/CRUD/Config_VendorHistoryTable";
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

const Vendor = () => {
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
  const [countryOptions, setCountryOptions] = useState([{ key: "", text: "Select Country" }]);
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Vendor"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Added by Gauri for Role Access on 13 Sep 2025
  const VendorPermission = getViewOptions?.[1] || {};

  // Function to check if any filters are currently applied
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  // Fetch country options from API
  const fetchCountryOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      
      const response = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { 
          userID: employeeId, 
          FieldName: 'countryid' 
        }
      });

      if (response?.status === 200) {
        const options = response.data?.data?.listInitiativeDetailDropDownEntity?.map((item) => ({
          key: String(item.id), // Ensure key is string
          text: item.name
        })) || [];
        console.log("Country options loaded:", options);
        // Add default "Select Country" option at the beginning
        setCountryOptions([{ key: "", text: "Select Country" }, ...options]);
      }
    } catch (error) {
      console.error('Error fetching country options:', error);
      toast.error('Failed to load country list');
      // Set default "Select Country" option even on error
      setCountryOptions([{ key: "", text: "Select Country" }]);
    }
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
    console.log("Edit row data:", row);
    console.log("Country value from API:", row.country);
    console.log("Country type:", typeof row.country);
    
    // setSelectedRow(row);
    setSelectedRow({
      ...row,
      vendorName: row.vendorName, // map details to projectSizeUnit field 
      // description: row.description, // map projectSizeUnit to projectSizeUnit field
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  // Filter section Added By Madhuri.K
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
  
    console.log("Item to delete:", itemToDelete); // Debug log
    console.log("vendorID value:", itemToDelete.vendorID); // Debug log
  
    try {
      const params = {
        VendorIDs: itemToDelete.vendorID,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      console.log("Delete API Response:", response);
      console.log("Response Status:", response?.status);
      console.log("Response Data:", response?.data);

      if (response?.status === 200) {
        // Handle the actual API response structure
        const resultMessage = response.data?.data?.Result?.[0]?.result;
        console.log("API Response:", response.data);
        console.log("Result Message:", resultMessage);
      
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("cannot be deleted")) {
            toast.error(resultMessage);   // ❌ Show API error message
            setShowDeleteModal(false);
            setItemToDelete(null);
          } else {
            toast.success("Vendor deleted successfully."); // ✅ Success case
            setShowDeleteModal(false);
            setItemToDelete(null);
            await loadVendors();           // Refresh list
          }
        } else {
          toast.success("Vendor deleted successfully."); // Fallback success
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadVendors();
        } 
      }
      
      
      else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error("Error deleting record");
    } finally {
      setLoading(false);
    }
  };
  const loadVendors = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      // Format date filters to remove timezone information (similar to UnlockUser page)
      const formattedFilters = { ...filters };
      if (formattedFilters.yearOfEstablishment) {
        // Convert Date object to YYYY-MM-DD format
        if (formattedFilters.yearOfEstablishment instanceof Date) {
          const year = formattedFilters.yearOfEstablishment.getFullYear();
          const month = String(formattedFilters.yearOfEstablishment.getMonth() + 1).padStart(2, '0');
          const day = String(formattedFilters.yearOfEstablishment.getDate()).padStart(2, '0');
          formattedFilters.yearOfEstablishment = `${year}-${month}-${day}`;
        } else if (typeof formattedFilters.yearOfEstablishment === 'string' && formattedFilters.yearOfEstablishment.includes('T')) {
          // Extract only the date part if it's an ISO string
          formattedFilters.yearOfEstablishment = formattedFilters.yearOfEstablishment.split('T')[0];
        }
      }

      if (formattedFilters.evaluationOn) {
        // Convert Date object to YYYY-MM-DD format
        if (formattedFilters.evaluationOn instanceof Date) {
          const year = formattedFilters.evaluationOn.getFullYear();
          const month = String(formattedFilters.evaluationOn.getMonth() + 1).padStart(2, '0');
          const day = String(formattedFilters.evaluationOn.getDate()).padStart(2, '0');
          formattedFilters.evaluationOn = `${year}-${month}-${day}`;
        } else if (typeof formattedFilters.evaluationOn === 'string' && formattedFilters.evaluationOn.includes('T')) {
          // Extract only the date part if it's an ISO string
          formattedFilters.evaluationOn = formattedFilters.evaluationOn.split('T')[0];
        }
      }

      const params = { PageNumber: page, UserName: userName, ...formattedFilters };
      const res = await AxiosInstance1.get(config.api.list, { params });
      // const res = await AxiosInstance1.get(config.api.list, {
      //   params: { PageNumber: page, UserName: userName, ...filters }
      // });
  
      const checklistMakers = res.data?.data || [];
      console.log("Raw API response data:", checklistMakers); // Debug log
      const mapped = checklistMakers.map(item => {
        console.log("Mapping item:", item); // Debug individual item
        console.log("vendorID value:", item.vendorID); // Debug vendorID
        return {
          vendorName: item.vendorName,
          vendorID: item.vendorID, // Map vendorID to vendorID for consistency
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
        };
      });
      console.log("Mapped data:", mapped); // Debug log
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

  // Email validation function
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // URL validation function
  const isValidURL = (url) => {
    if (!url || url.trim() === '') return true; // URL is optional, so empty is valid
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSave = async (formData) => {
    // Validation: Check required fields
    if (!formData.vendorNameAbbr || formData.vendorNameAbbr.trim() === '') {
      toast.error('Abbreviated Name should not be left blank');
      return;
    }
    if (!formData.nameOfFirm || formData.nameOfFirm.trim() === '') {
      toast.error('Name should not be left blank');
      return;
    }
    if (!formData.email || formData.email.trim() === '') {
      toast.error('Email should not be left blank');
      return;
    }

    // Email validation
    if (!isValidEmail(formData.email)) {
      toast.error('Please enter Valid EmailID');
      return;
    }

    // URL validation
    if (!isValidURL(formData.url)) {
      toast.error('Please enter Valid URL');
      return;
    }

    // Format date fields to ensure they are strings
    const processedFormData = { ...formData };
    
    try {
      if (processedFormData.yearOfEstablishment) {
        if (processedFormData.yearOfEstablishment instanceof Date) {
          // Use local date formatting to avoid timezone issues
          const year = processedFormData.yearOfEstablishment.getFullYear();
          const month = String(processedFormData.yearOfEstablishment.getMonth() + 1).padStart(2, '0');
          const day = String(processedFormData.yearOfEstablishment.getDate()).padStart(2, '0');
          processedFormData.yearOfEstablishment = `${year}-${month}-${day}`;
        } else if (typeof processedFormData.yearOfEstablishment === 'string') {
          processedFormData.yearOfEstablishment = processedFormData.yearOfEstablishment.split('T')[0];
        } else {
          // For any other type, try to convert to string and extract date part
          const dateStr = String(processedFormData.yearOfEstablishment);
          if (dateStr.includes('T')) {
            processedFormData.yearOfEstablishment = dateStr.split('T')[0];
          }
        }
      }
      
      if (processedFormData.evaluationOn) {
        if (processedFormData.evaluationOn instanceof Date) {
          // Use local date formatting to avoid timezone issues
          const year = processedFormData.evaluationOn.getFullYear();
          const month = String(processedFormData.evaluationOn.getMonth() + 1).padStart(2, '0');
          const day = String(processedFormData.evaluationOn.getDate()).padStart(2, '0');
          processedFormData.evaluationOn = `${year}-${month}-${day}`;
        } else if (typeof processedFormData.evaluationOn === 'string') {
          processedFormData.evaluationOn = processedFormData.evaluationOn.split('T')[0];
        } else {
          // For any other type, try to convert to string and extract date part
          const dateStr = String(processedFormData.evaluationOn);
          if (dateStr.includes('T')) {
            processedFormData.evaluationOn = dateStr.split('T')[0];
          }
        }
      }
    } catch (error) {
      console.error('Error processing form date fields:', error);
      // Continue with original values if date processing fails
    }
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    console.log("Form Data received:", processedFormData);
    console.log("Selected Row:", selectedRow);
    
    try {
      let response;
      if (selectedRow && selectedRow.vendorID) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          VendorID: selectedRow.vendorID,
          VendorNameAbbr: processedFormData.vendorNameAbbr,
          NameOfFirm: processedFormData.nameOfFirm,
          Address: processedFormData.address,
          City: processedFormData.city,
          Pincode: processedFormData.pincode,
          State: processedFormData.state,
          Country: processedFormData.country,
          Phone: processedFormData.phone,
          Fax: processedFormData.fax,
          Email: processedFormData.email,
          URL: processedFormData.url,
          ContactPerson: processedFormData.contactPerson,
          EvaluationOn: processedFormData.evaluationOn,
          YearOfEstablishment: processedFormData.yearOfEstablishment,
          NoOfSimilarProjects: processedFormData.noOfSimilarProjects,
          TurnOver: processedFormData.turnOver,
          NameAddOfBankers: processedFormData.nameAddOfBankers,
          BankGuaranteeLimit: processedFormData.bankGuaranteeLimit,
          CreditLimit: processedFormData.creditLimit,
          WireTransferDetails: processedFormData.wireTransferDetails,
          UserName: userName,
        };
        console.log("PUT params for edit:", params);
        response = await AxiosInstance1.put(config.api.edit, null, {
          params: params
        });
        console.log("PUT response:", response);
      } else {
        // Add - Use POST endpoint with query parameters
        const params = {
          VendorNameAbbr: processedFormData.vendorNameAbbr,
          NameOfFirm: processedFormData.nameOfFirm,
          Address: processedFormData.address,
          City: processedFormData.city,
          Pincode: processedFormData.pincode,
          State: processedFormData.state,
          Country: processedFormData.country,
          Phone: processedFormData.phone,
          Fax: processedFormData.fax,
          Email: processedFormData.email,
          URL: processedFormData.url,
          ContactPerson: processedFormData.contactPerson,
          EvaluationOn: processedFormData.evaluationOn,
          YearOfEstablishment: processedFormData.yearOfEstablishment,
          NoOfSimilarProjects: processedFormData.noOfSimilarProjects,
          TurnOver: processedFormData.turnOver,
          NameAddOfBankers: processedFormData.nameAddOfBankers,
          BankGuaranteeLimit: processedFormData.bankGuaranteeLimit,
          CreditLimit: processedFormData.creditLimit,
          WireTransferDetails: processedFormData.wireTransferDetails,
          UserName: userName,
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
        const resultMessage = response.data?.data?.Result?.[0]?.result;
        console.log("API Result Message:", resultMessage);
      
        if (resultMessage) {
          // Check if it's a success message from API
          if (resultMessage.toLowerCase().includes("inserted successfully")) {
            // Show custom success message for insert
            toast.success('Vendor saved successfully');
            setDrawerOpen(false);
            setSelectedRow(null);
            await loadVendors();
          } else if (resultMessage.toLowerCase().includes("updated successfully")) {
            // Show custom success message for update
            toast.success('Vendor Updated successfully');
            setDrawerOpen(false);
            setSelectedRow(null);
            await loadVendors();
          } else {
            // Show error message for other cases (like validation errors)
            toast.error(resultMessage);
          }
        } else {
          // Fallback success case - no result message
          toast.success(selectedRow ? 'Vendor Updated Successfully' : 'Vendor Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadVendors();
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
    loadVendors();
    fetchCountryOptions();
  }, [currentPage]);
  useEffect(() => {
    if (getViewOptions) {
      loadVendors();
    }
  }, [currentPage, getViewOptions]);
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
                {/* Added by Gauri for Role Access on 13 Sep 2025 */}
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
      // Basic Info
        // { name: "vendorName", label: "Vendor", placeholder: "Enter Vendor" },
      { name: "vendorNameAbbr", label: "Abbreviated Name", placeholder: "Enter Abbreviated Name" },
      { name: "nameOfFirm", label: "Name", placeholder: "Enter Name" },
      
      // Contact Info
      { name: "address", label: "Address", type: "textarea", placeholder: "Enter Address" },
      { name: "city", label: "City", placeholder: "Enter City" },
      { name: "state", label: "State/Province", placeholder: "Enter State/Province" },
      { name: "pincode", label: "Pin code/Zip", placeholder: "Enter Pin code/Zip" },
      { name: "country", label: "Country", type: "dropdown", placeholder: "Select Country", options: countryOptions },
      { name: "phone", label: "Phone", placeholder: "Enter Phone" },
      { name: "fax", label: "Fax", placeholder: "Enter Fax" },
      { name: "email", label: "Email", placeholder: "Enter Email" },
      { name: "url", label: "URL", placeholder: "Enter URL" },
      { name: "contactPerson", label: "Contact Person", placeholder: "Enter Contact Person" },
      
      // Company Info
      { name: "yearOfEstablishment", label: "Year of Establishment", type: "date", placeholder: "Select Date" },
      { name: "noOfSimilarProjects", label: "No. of Similar Projects", placeholder: "Enter Number" },
      
      // Financials
      { name: "turnOver", label: "Turn Over", placeholder: "Enter Turn Over" },
      { name: "nameAddOfBankers", label: "Name & Address Of Bankers", type: "textarea", placeholder: "Enter Details" },
      { name: "bankGuaranteeLimit", label: "Bank Guarantee Limit", placeholder: "Enter Limit" },
      { name: "creditLimit", label: "Credit Limit", placeholder: "Enter Credit Limit" },
      { name: "wireTransferDetails", label: "Wire Transfer Details", placeholder: "Enter Wire Transfer Details" },
      
      // Evaluation
      { name: "evaluationOn", label: "Evaluation Date", type: "date", placeholder: "Select Date" }
    ]}
    searchFilters={searchFilters}
    onSearch={(filters) => {
      setSearchFilters(filters);
      // setShowSearchForm(false);
      setCurrentPage(1); // Reset to first page when filter is applied
      loadVendors(1, filters); // pass filters to API
    }}
    onClearFilters={() => {
      setSearchFilters({});
      setCurrentPage(1); // Reset to first page when filter is applied
      loadVendors(1, {});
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
               {/* VendorDrawerForm Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
       <VendorDrawerForm
         open={drawerOpen}
         onClose={() => setDrawerOpen(false)}
              // canAdd={canAdd}
              // canEdit={canEdit} 
              VendorPermission={VendorPermission}   // Added by Gauri for Role Access on 13 Sep 2025
         // title={selectedRow ? "Edit Vendor" : "Add Vendor"}
         title={
           <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
             <Typography variant="h6" sx={{ fontSize: 16 }}>
             Vendor Details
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
         isEditMode={!!selectedRow} // true when editing, false when adding - Checklist Maker tab only shows in edit mode
         detailsContent={
           <DetailsContentForm
             fields={[
               // Basic Info
                    {
                      name: "vendorNameAbbr",
                 label: (
                   <span>
                     Abbreviated Name <span style={{ color: "red" }}>*</span>
                   </span>
                 ), 
                 placeholder: "Enter Abbreviated Name",
                 maxLength: 20,
                onInput: (e) => {
                  if (e.target.value.length > 20) {
                    e.target.value = e.target.value.slice(0, 20);
                  }
                }
               },
                    {
                      name: "nameOfFirm",
                 label: (
                   <span>
                     Name <span style={{ color: "red" }}>*</span>
                   </span>
                 ), 
                 placeholder: "Enter Name",
                 maxLength: 50,
                onInput: (e) => {
                  if (e.target.value.length > 50) {
                    e.target.value = e.target.value.slice(0, 50);
                  }
                }
               },
               
               // Contact Info
                    {
                      name: "address",
                 label: "Address", 
                 type: "textarea", 
                 placeholder: "Enter Address",
                 maxLength: 255,
                 onInput: (e) => {
                   if (e.target.value.length > 255) {
                     e.target.value = e.target.value.slice(0, 255);
                   }
                 }
               },
                    {
                      name: "city",
                 label: "City", 
                 placeholder: "Enter City",
                 maxLength: 30,
                 onInput: (e) => {
                   if (e.target.value.length > 30) {
                     e.target.value = e.target.value.slice(0, 30);
                   }
                 }
               },
                    {
                      name: "state",
                 label: "State/Province", 
                 placeholder: "Enter State/Province",
                 maxLength: 30,
                 onInput: (e) => {
                   if (e.target.value.length > 30) {
                     e.target.value = e.target.value.slice(0, 30);
                   }
                 }
               },
                    {
                      name: "pincode",
                 label: "Pin code/Zip", 
                 placeholder: "Enter Pin code/Zip",
                 maxLength: 30,
                    onInput: (e) => {
                      let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                      numericValue = numericValue.slice(0, 30); // Limit to 30 digits
                  
                      // Prevent only "0" as input
                      if (numericValue === "0") {
                        numericValue = "";
                      }
                  
                      e.target.value = numericValue;
                    }
               },
                    {
                      name: "country",
                 label: "Country", 
                 type: "dropdown", 
                 placeholder: "Select Country",
                 options: countryOptions
               },
                    {
                      name: "phone",
                 label: "Phone", 
                 placeholder: "Enter Phone",
                 maxLength: 15,
                 onInput: (e) => {
                   let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                   numericValue = numericValue.slice(0, 15); // Limit to 15 digits
               
                   // Prevent only "0" as input
                   if (numericValue === "0") {
                     numericValue = "";
                   }
               
                   e.target.value = numericValue;
                 }
               },
                    {
                      name: "fax",
                 label: "Fax", 
                 placeholder: "Enter Fax",
                 maxLength: 15,
                    onInput: (e) => {
                      let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                      numericValue = numericValue.slice(0, 15); // Limit to 15 digits
                  
                      // Prevent only "0" as input
                      if (numericValue === "0") {
                        numericValue = "";
                      }
                  
                      e.target.value = numericValue;
                    }
               },
                    {
                      name: "email",
                 label: (
                   <span>
                     Email <span style={{ color: "red" }}>*</span>
                   </span>
                 ), 
                 placeholder: "Enter Email",
                 maxLength: 50,
                 onInput: (e) => {
                   if (e.target.value.length > 50) {
                     e.target.value = e.target.value.slice(0, 50);
                   }
                 }
               },
                    {
                      name: "url",
                 label: "URL", 
                 placeholder: "Enter URL",
                 maxLength: 50,
                 onInput: (e) => {
                   if (e.target.value.length > 50) {
                     e.target.value = e.target.value.slice(0, 50);
                   }
                 }
               },
                    {
                      name: "contactPerson",
                 label: "Contact Person", 
                 placeholder: "Enter Contact Person",
                 maxLength: 50,
                 onInput: (e) => {
                   if (e.target.value.length > 50) {
                     e.target.value = e.target.value.slice(0, 50);
                   }
                 }
               },
               
               // Company Info
                    {
                      name: "yearOfEstablishment",
                 label: "Year of Establishment", 
                 type: "date", 
                 placeholder: "Select Date"
               },
                    {
                      name: "noOfSimilarProjects",
                 label: "No. of Similar Projects", 
                 placeholder: "Enter No. of Similar Projects",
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
               // Financials
                    {
                      name: "turnOver",
                 label: "Turn Over", 
                 placeholder: "Enter Turn Over",
                 maxLength: 15,
                    onInput: (e) => {
                      let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                      numericValue = numericValue.slice(0, 15); // Limit to 15 digits
                  
                      // Prevent only "0" as input
                      if (numericValue === "0") {
                        numericValue = "";
                      }
                  
                      e.target.value = numericValue;
                    }
               },
                    {
                      name: "nameAddOfBankers",
                 label: "Name & Address Of Bankers", 
                 type: "textarea", 
                 placeholder: "Enter Details",
                 maxLength: 1000,
                 onInput: (e) => {
                   if (e.target.value.length > 1000) {
                     e.target.value = e.target.value.slice(0, 1000);
                   }
                 }
               },
                    {
                      name: "bankGuaranteeLimit",
                 label: "Bank Guarantee Limit", 
                 placeholder: "Enter Limit",
                maxLength: 15,
                    onInput: (e) => {
                      let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                      numericValue = numericValue.slice(0, 15); // Limit to 15 digits
                  
                      // Prevent only "0" as input
                      if (numericValue === "0") {
                        numericValue = "";
                      }
                  
                      e.target.value = numericValue;
                    }
               },
                    {
                      name: "creditLimit",
                 label: "Credit Limit", 
                 placeholder: "Enter Credit Limit",
                 maxLength: 15,
                    onInput: (e) => {
                      let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                      numericValue = numericValue.slice(0, 15); // Limit to 15 digits
                  
                      // Prevent only "0" as input
                      if (numericValue === "0") {
                        numericValue = "";
                      }
                  
                      e.target.value = numericValue;
                    }
               },
                    {
                      name: "wireTransferDetails",
                 label: "Wire Transfer Details", 
                 placeholder: "Enter Wire Transfer Details",
                 maxLength: 15,
                 onInput: (e) => {
                   // Trim whitespace and limit length
                   let value = e.target.value.trim();
                   if (value.length > 15) {
                     value = value.slice(0, 15);
                   }
                   e.target.value = value;
                 },
                 onChange: (e) => {
                   // Ensure proper handling on change
                   let value = e.target.value.trim();
                   if (value.length > 15) {
                     value = value.slice(0, 15);
                   }
                   e.target.value = value;
                 }
               },
               
               // Evaluation
                    {
                      name: "evaluationOn",
                 label: "Evaluation Date", 
                 type: "date", 
                 placeholder: "Select Date"
               }
             ]}
             initialValues={{
              /// /  vendorName: selectedRow?.vendorName || '',
               vendorNameAbbr: selectedRow?.vendorNameAbbr || '',
               nameOfFirm: selectedRow?.nameOfFirm || '',
               address: selectedRow?.address || '',
               city: selectedRow?.city || '',
               state: selectedRow?.state || '',
               pincode: selectedRow?.pincode || '',
               country: selectedRow?.country ? String(selectedRow.country) : '',
               phone: selectedRow?.phone || '',
               fax: selectedRow?.fax || '',
               email: selectedRow?.email || '',
               url: selectedRow?.url || '',
               contactPerson: selectedRow?.contactPerson || '',
               yearOfEstablishment: selectedRow?.yearOfEstablishment ? (() => {
                 const dateStr = selectedRow.yearOfEstablishment;
                 // Handle date string to avoid timezone issues
                 if (typeof dateStr === 'string' && dateStr.includes('-')) {
                   // If it's already in YYYY-MM-DD format, create date in local timezone
                   const [year, month, day] = dateStr.split('-');
                   return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                 }
                 return new Date(dateStr);
               })() : null,
               noOfSimilarProjects: selectedRow?.noOfSimilarProjects || '',
               turnOver: selectedRow?.turnOver || '',
               nameAddOfBankers: selectedRow?.nameAddOfBankers || '',
               bankGuaranteeLimit: selectedRow?.bankGuaranteeLimit || '',
               creditLimit: selectedRow?.creditLimit || '',
               wireTransferDetails: selectedRow?.wireTransferDetails ? selectedRow.wireTransferDetails.trim() : '',
               evaluationOn: selectedRow?.evaluationOn ? (() => {
                 const dateStr = selectedRow.evaluationOn;
                 // Handle date string to avoid timezone issues
                 if (typeof dateStr === 'string' && dateStr.includes('-')) {
                   // If it's already in YYYY-MM-DD format, create date in local timezone
                   const [year, month, day] = dateStr.split('-');
                   return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                 }
                 return new Date(dateStr);
               })() : null,
                    vendorID: selectedRow?.vendorID
             }}
             onFormLoad={() => {
               console.log("Form loaded with selectedRow:", selectedRow);
               console.log("Country value being passed to form:", selectedRow?.country ? String(selectedRow.country) : '');
               console.log("Available country options:", countryOptions);
             }}
             onSubmit={handleSave}
             loading={loading}
             submitLabel="Save"
             canDelete={canDelete}
             isEdit={!!selectedRow}    // Add this line
             canAdd={canAdd}           // Add this line
             canEdit={canEdit}  
             columns={2}
           />
         }
                   checklistMakerContent={
             <VendorTabContent
                  VendorIDs={selectedRow?.vendorID}
                  VendorPermission={VendorPermission}   // Added by Gauri for Role Access on 13 Sep 2025
             />
           }
           historyContent={
             selectedRow ? (
               <InitiativeMaster_History
                 auditType="Vendor"
                    refId={selectedRow?.vendorID}
               />
             ) : null
           }
       />
        {/* VendorDrawerForm Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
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


export default Vendor;