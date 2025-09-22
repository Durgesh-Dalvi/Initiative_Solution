import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ChecklistMakerConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ChecklistMakerDrawerForm from './ChecklistMakerDrawerForm';
import ChecklistMakerTabContent from './ChecklistMakerTabContent';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import Config_ChecklistHistoryTable from "app/hooks/CRUD/Config_ChecklistHistoryTable";
// import Config_ChecklistMakerHistoryTable from "app/hooks/CRUD/Config_ChecklistMakerHistoryTable";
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
const ChecklistMaker = () => {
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
  const tagId = tagMappings["Checklist Maker"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Get Checklist Maker sub tab permissions
  const { getViewOptions: getChecklistMakerViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const ChecklistMakerPermission = getChecklistMakerViewOptions?.[1] || {};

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
      questionnaireName: row.questionnaireName, // map details to projectSizeUnit field 
      // description: row.description, // map projectSizeUnit to projectSizeUnit field
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };
const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
  
    try {
      const params = {
        CheckListMakerID: itemToDelete.questionnaireID,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      if (response?.status === 200) {
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
      
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("cannot be deleted")) {
            toast.error(resultMessage);   // ❌ error case
            setShowDeleteModal(false);
            setItemToDelete(null);
          } else {
            toast.success("Checklist Maker deleted successfully."); // ✅ success case
            setShowDeleteModal(false);
            setItemToDelete(null);
            await loadChecklistMakers();           // refresh list
          }
        } else {
          toast.success("Checklist Maker deleted successfully."); // fallback success
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadChecklistMakers();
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
  const loadChecklistMakers = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNumber: page, UserName: userName, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });
      // const res = await AxiosInstance1.get(config.api.list, {
      //   params: { PageNumber: page, UserName: userName, ...filters }
      // });
  
      const checklistMakers = res.data?.data || [];
      const mapped = checklistMakers.map(item => ({
        questionnaireName: item.questionnaireName,
        action: (
          <>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            </Tooltip>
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
    // Validation: Check if ChecklistMaker is empty
    if (!formData.questionnaireName || formData.questionnaireName.trim() === '') {
      toast.error('Checklist Maker should not be left blank');
      return; // Stop execution if validation fails
    }
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);
    
    try {
      let response;
      if (selectedRow && selectedRow.questionnaireID) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          CheckListMakerID: selectedRow.questionnaireID,
          questionnaireName: formData.questionnaireName,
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
          questionnaireName: formData.questionnaireName,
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
        const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
      
        if (resultMessage && resultMessage.includes("already exists")) {
          toast.error("Checklist Maker already exists.");
        } else {
          toast.success(selectedRow ? 'Checklist Maker Updated Successfully' : 'Checklist Maker Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadChecklistMakers();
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
    loadChecklistMakers();
  }, [currentPage]);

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
        {/* <PrimaryButton color="primary" onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
          Add
        </PrimaryButton> */}
        </div>
      </Box>
{/* Filter Section Start here */}
      {showSearchForm && (
  <ConfigSearchAdvanceForm
    fields={[
        { name: "questionnaireName", label: "Prioritization Checklist", placeholder: "Enter Prioritization Checklist" },
      // { name: "details", label: "Description", type: "textarea", placeholder: "Enter Description" }
    ]}
    searchFilters={searchFilters}
    onSearch={(filters) => {
      setSearchFilters(filters);
      // setShowSearchForm(false);
      setCurrentPage(1); // Reset to first page when filter is applied
      loadChecklistMakers(1, filters); // pass filters to API
    }}
    onClearFilters={() => {
      setSearchFilters({});
      setCurrentPage(1); // Reset to first page when filter is applied
      loadChecklistMakers(1, {});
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
               {/* ChecklistMakerDrawerForm Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
      {getViewOptions && (
        <ChecklistMakerDrawerForm
         open={drawerOpen}
         onClose={() => setDrawerOpen(false)}
         // title={selectedRow ? "Edit ChecklistMaker" : "Add ChecklistMaker"}
         title={
           <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
             <Typography variant="h6" sx={{ fontSize: 16 }}>
             Checklist Maker Details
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
               { name: "questionnaireName",
                 //  label: "ChecklistMaker",
                 label: (
                   <span>
                     Prioritization Checklist <span style={{ color: "red" }}>*</span>
                   </span>
                 ), placeholder: "Enter Prioritization Checklist",
                 disabled: !!selectedRow, 
                 readonly: !!selectedRow,
                 maxLength: 50,
                 onInput: (e) => {
                   if (e.target.value.length > 50) {
                     e.target.value = e.target.value.slice(0, 50);
                     }
                   }
                 },
               // { name: "projectSizeUnit", label: "Description", type: "textarea", placeholder: "Enter Description" },
             ]}
             initialValues={{
               questionnaireName: selectedRow?.questionnaireName || '',  // Map to the correct field name
               questionnaireID: selectedRow?.questionnaireID
             }}
             onSubmit={handleSave}
             loading={loading}
             submitLabel="Save"
             hideSaveButton={!!selectedRow} // Hide Save button and mandatory text when editing
           />
         }
         checklistMakerContent={
            <ChecklistMakerTabContent
              getViewOptions={getViewOptions}
              questionnaireID={selectedRow?.questionnaireID}
              ChecklistMakerPermission={ChecklistMakerPermission}
            />
          }
          ChecklistMakerPermission={ChecklistMakerPermission}
        //  historyContent={
        //    selectedRow ? (
        //      <Config_ChecklistHistoryTable
        //        auditType="ChecklistMaker"
        //        refId={selectedRow?.questionnaireID}
        //      />
        //    ) : null
        //  }
       />
        )}
        {/* ChecklistMakerDrawerForm Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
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
       {getViewOptions && (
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
       )}
        {/* DeleteConfirmation Dialog End here */}
    </div>
    </>
    )}
    </div>
  );
};

export default ChecklistMaker;