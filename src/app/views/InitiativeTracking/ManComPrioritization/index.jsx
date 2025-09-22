import React, { useState, useEffect } from "react";
import Man_Con_Tbl from "./Man_Con_Tbl";
import SearchIcon from "../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../assets/img/searchlist-red-icn.svg";
// Added references by Madhuri.K
import "../../../style_custom.css";
import { Tooltip } from "@mui/material";
import SearchAdvanceForm from "./SearchAdvanceForm";
import { PrimaryButton } from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
// Added by Madhuri.K for Role Access on 06-06-2025

import tagMappings from "app/TagNames/tag";
import useGetViewOptions from "app/hooks/useGetViewOptions";


const ChecklistItem = ({ onClose, onSearch }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]); // State for fetched data
  const [showForm, setShowForm] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ProdrawerOpen, setProdrawerOpen] = useState(false);
  //  Accordion state
  const [expanded, setExpanded] = useState(true);
  const [formInputs, setFormInputs] = useState({});
  const [originalData, setOriginalData] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [page, setPage] = useState(1);
  const [tableData, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

    // Added by MAdhuri.K for Role Access on 24 Apr 2025
  const tagId = tagMappings["Man-Com Prioritization"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  // Get user data
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;

  // Helper function to check if any filters are applied
  const hasActiveFilters = () => {
    return Object.values(searchFilters).some(value => value !== "" && value !== null && value !== undefined);
  };

  const handleToggleAccordion = () => {
    setExpanded((prev) => !prev);
  };

  const handleShowForm = () => {
    setShowForm(!showForm);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  const handleDrawerOpen = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleDrawerProOpen = () => {
    setProdrawerOpen(!ProdrawerOpen);
  };
  
  const handleDrawerClose = () => {
    toast.dismiss(); // clean up
    setDrawerOpen(false);
  };
  
  const handleDrawer_Pro_Close = () => {
    setProdrawerOpen(false);
  };

  // Function to clear all filters
  const handleClearFilters = () => {
    setSearchFilters({});
    setPage(1);
    fetchData(1, {}); // Fetch data without any filters
    // setShowForm(false); // Close the form after clearing
    // toast.success("Filters cleared successfully");
  };

  // Centralized fetchData function
  const fetchData = async (pageNumber = 1, filters = {}) => {
    setIsLoading(true);
    try {
      const params = {
        businessBenefits: filters.businessBenefits || "",
        DepartmentRating: filters.departmentRating || "",
        InitiativeCode: filters.initiativeCode || "",
        InitiativeTitle: filters.initiativeTitle || "",
        initiativeImage: filters.initiativeImage || "",
        ManComPriority: filters.manComPriority || "",
        OrganizationUnit: filters.organizationUnitId || "",
        Size: filters.SIZE || "",
        PageNumber: pageNumber,
        PageSize: 5,
        UserID: userID,
      };

      console.log("Fetching data with params:", params); // Debug log

      const response = await AxiosInstance1.get("/api/InitTrakingManCPrio/GetManComPriorityDetails", { params });
      
      const fetchedData = response.data.data.manComPrioritizationEntity || [];
      setTableData(fetchedData);
      setOriginalData(fetchedData);
      setData(fetchedData);

      console.log("Fetched data:", fetchedData); // Debug log
      
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to fetch data");
      setTableData([]);
      setOriginalData([]);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    if (userID) {
      fetchData(1, {});
    }
  }, [userID]);

  // Handle search with filters
  const handleSearch = (filters) => {
    console.log("Search filters received:", filters); // Debug log
    setSearchFilters(filters);
    setPage(1);
    fetchData(1, filters);
    // setShowForm(false); // Close form after search
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchData(newPage, searchFilters);
  };

  // Function to validate form inputs before saving
  // const validateInputs = () => {
  //   const validationErrors = [];
    
  //   // Check each item in tableData for validation
  //   tableData.forEach((item) => {
  //     const itemInputs = formInputs[item.ideaID] || {};
      
  //     // Get current values (either from formInputs or original data)
  //     const departmentRating = itemInputs.departmentRating !== undefined ? 
  //       itemInputs.departmentRating : (item.departmentRating || "");
  //     const manComPriority = itemInputs.manComPriority !== undefined ? 
  //       itemInputs.manComPriority : (item.manComPriority || "");
      
  //     // Check if Department Rating is enabled and blank
  //     if (item.deptFlag === 1 && (!departmentRating || departmentRating.toString().trim() === "")) {
  //       validationErrors.push(`Department Rating should not be left blank for "${item.initiativeTitle || item.initiativeCode}"`);
  //     }
      
  //     // Check if Man-Com Priority is enabled and blank
  //     if (item.manCPrioFlag === 1 && (!manComPriority || manComPriority.toString().trim() === "")) {
  //       validationErrors.push(`Man-Com Priority should not be left blank for "${item.initiativeTitle || item.initiativeCode}"`);
  //     }
  //   });
    
  //   return validationErrors;
  // };
// Function to validate form inputs before saving
const validateInputs = () => {
  const validationErrors = [];
  
  // Check each item in tableData for validation
  tableData.forEach((item) => {
    const itemInputs = formInputs[item.ideaID] || {};
    
    // Get current values (either from formInputs or original data)
    // Use nullish coalescing to handle 0 values properly
    const departmentRating = itemInputs.departmentRating !== undefined ? 
      itemInputs.departmentRating : (item.departmentRating ?? "");
    const manComPriority = itemInputs.manComPriority !== undefined ? 
      itemInputs.manComPriority : (item.manComPriority ?? "");
    
    // Check if Department Rating is enabled and blank
    // Convert to string and check for empty/whitespace, but allow 0
    if (item.deptFlag === 1 && (departmentRating === "" || departmentRating === null || departmentRating === undefined || (typeof departmentRating === 'string' && departmentRating.trim() === ""))) {
      validationErrors.push(`Department Rating should not be left blank for "${item.initiativeTitle || item.initiativeCode}"`);
    }
    
    // Check if Man-Com Priority is enabled and blank
    // Convert to string and check for empty/whitespace, but allow 0
    if (item.manCPrioFlag === 1 && (manComPriority === "" || manComPriority === null || manComPriority === undefined || (typeof manComPriority === 'string' && manComPriority.trim() === ""))) {
      validationErrors.push(`Man-Com Priority should not be left blank for "${item.initiativeTitle || item.initiativeCode}"`);
    }
  });
  
  return validationErrors;
};

  const handleSave = async () => { 
    if (isSaving) return; //  Prevent rapid double clicks
    
    // Validate inputs before saving
    const validationErrors = validateInputs();
    if (validationErrors.length > 0) {
      // Show validation error messages
      validationErrors.forEach(error => {
        toast.error(error);
      });
      return; // Stop the save process
    }
    
    setIsSaving(true);
    toast.dismiss();

    //  Add flags to show toast only once per type
    let showDeptToast = false;
    let showPriorityToast = false;

    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      for (const [initiativeId, values] of Object.entries(formInputs)) {
        const initiativeIDNum = parseInt(initiativeId, 10);
        const originalItem = originalData.find(item => item.ideaID === initiativeIDNum);

        // If originalItem not found, skip it
        if (!originalItem) continue;

        const departmentRatingChanged =
          values.departmentRating !== undefined &&
          values.departmentRating !== (originalItem?.departmentRating ?? "");

        const manComPriorityChanged =
          values.manComPriority !== undefined &&
          parseFloat(values.manComPriority) !== parseFloat(originalItem?.manComPriority ?? 0);

        //  Skip API call if nothing changed
        if (!departmentRatingChanged && !manComPriorityChanged) {
          continue;
        }

        const payload = {
          intInitiativeID: initiativeIDNum,
          strDepartmentRating: values.departmentRating ?? originalItem.departmentRating ?? "",
          fltSeedNumber: parseFloat(values.manComPriority ?? originalItem.manComPriority ?? 0),
          userName,
        };

        const response = await AxiosInstance1.post(
          "/api/InitTrakingManCPrio/InsertUpdateManComPrioritization",
          payload
        );

        if (response?.data?.message === "Error" && response?.data?.data?.validationMsesage) {
          toast.error(response.data.data.validationMsesage);
        } else {
          //  Set flags instead of showing toasts now
          if (departmentRatingChanged) {
            showDeptToast = true;
          }
          if (manComPriorityChanged) {
            showPriorityToast = true;
          }
        }
      }

      //  Show toast only once for each type
      if (showDeptToast) {
        toast.success("Department Rating saved successfully.");
      }
      if (showPriorityToast) {
        toast.success("Man-Com Priority saved successfully.");
      }

      // Refresh data after save
      fetchData(page, searchFilters);

    } catch (error) {
      console.error("Error saving data:", error);
      toast.error("Failed to save data.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
       <>
      {!hasAnyPermission ? (
        <div className="text-center mt-4 py-2" style={{ backgroundColor: "#F1F1F1" }}>
          You are not authorized to view this page.
        </div>
      ) : (
        <>
      <div className="container mt-3">
        <div className="row mb-1">
          <div className="col-sm-12 text-end">
            {/* Show SearchIcon when no filters are applied, SearchRedIcon when filters are active */}
            {!hasActiveFilters() ? (
              <Tooltip title="Search">
                <img 
                  src={SearchIcon} 
                  alt="Search" 
                  onClick={handleShowForm} 
                  style={{ cursor: 'pointer' }} 
                />
              </Tooltip>
            ) : (
              <Tooltip title="Applied Filter">
                <img 
                  src={SearchRedIcon} 
                  alt="Active Search" 
                  onClick={handleShowForm} 
                  style={{ cursor: 'pointer' }} 
                />
              </Tooltip>
            )}
             {canEdit && (
            <PrimaryButton className="ms-2" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </PrimaryButton>
             )}
          </div>
        </div>

        {showForm && (
          <SearchAdvanceForm
            onClose={handleCloseForm}
            searchFilters={searchFilters}
            onSearch={handleSearch}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters()}
          />
        )}
        
        {isLoading ? (
          <div className="text-center my-4">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <Man_Con_Tbl
            ChecklistItem={tableData}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            formInputs={formInputs}
            setFormInputs={setFormInputs}
            setOriginalData={setOriginalData}
            searchFilters={searchFilters}
            page={page}
            onPageChange={handlePageChange}
          />
        )}
      </div>
        </>
      )}
    </>
  );
};

export default ChecklistItem;