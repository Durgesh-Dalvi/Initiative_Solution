import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './DocumentsCategoryConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DocumentsCategoryDrawerForm from './DocumentsCategoryDrawerForm';
import DocumentsCategoryTabContent from './DocumentsCategoryTabContent';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import GeneralInfo_History from "app/hooks/CRUD/GeneralInfo_History";
// import Config_DocumentsCategoryHistoryTable from "app/hooks/CRUD/Config_DocumentsCategoryHistoryTable";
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
const DocumentsCategory = () => {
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
  const tagId = tagMappings["Documents Category"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const { getViewOptions: getSubCategoryViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  // Added by Gauri for Role Access on 02 Sep 2025
  const SubCategoryPermission = getSubCategoryViewOptions?.[1] || {};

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
    setSelectedRow({
      ...row,
      category: row.category,
      directoryName: row.directoryName,
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    console.log("Item to delete:", row); // Debug log
    setShowDeleteModal(true);
  };
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);

    try {
      const params = {
        CategoryID: itemToDelete.categoryID,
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
            // Modify alert message by Gauri on 10 Sep 2025
            toast.success(`Documents Category '${itemToDelete.directoryName}' deleted successfully.`); // ✅ success case
            setShowDeleteModal(false);
            setItemToDelete(null);
            await loadDocumentsCategorys();           // refresh list
          }
        } else {
          // Modify alert message by Gauri on 10 Sep 2025
          toast.success(`Documents Category '${itemToDelete.directoryName}' deleted successfully.`); // fallback success
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadDocumentsCategorys();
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
  const loadDocumentsCategorys = async (page = currentPage, filters = searchFilters) => {
    try {
      const params = {
        PageNO: page,
        PageSize: pagination.pageSize,
        CategoryID: filters.categoryID || '',
        Category: filters.category || '',
        DirectoryName: filters.directoryName || ''
      };

      const res = await AxiosInstance1.get(config.api.list, { params });

      const documentsCategory = res.data?.data || [];
      const mapped = documentsCategory.map(item => ({
        category: item.category,
        directoryName: item.directoryName,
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

      const pageInfo = res.data?.paginationEntities?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

    } catch (error) {
      console.error("Error loading documents category", error);
      setData([]);
    }
  };

  const handleSave = async (formData) => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));

    // Validation: Check if DocumentsCategory is empty
    if (!formData.category || formData.category.trim() === '') {
      toast.error('Category Type should not be left blank');
      return; // Stop execution if validation fails
    }
    if (!formData.directoryName || formData.directoryName.trim() === '') {
      toast.error('Directory Name should not be left blank');
      return; // Stop execution if validation fails
    }

    setLoading(true);
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);

    try {
      let response;
      if (selectedRow && selectedRow.categoryID) {
        // Edit - Use PUT endpoint with parameters
        const params = {
          CategoryID: selectedRow.categoryID,
          Category: formData.category,
          DirectoryName: formData.directoryName,
          ModifiedBy: userdata?.userName
        };
        console.log("PUT params for edit:", params);
        response = await AxiosInstance1.put(config.api.edit, null, {
          params: params
        });
        console.log("PUT response:", response);
      } else {
        // Add - Use POST endpoint with parameters
        const params = {
          Category: formData.category,
          DirectoryName: formData.directoryName,
          CreatedBy: userdata?.userName,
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
          if (resultMessage.toLowerCase().includes("category")) {
            toast.error("Category Type already exists.");
          } else if (resultMessage.toLowerCase().includes("directory")) {
            toast.error("Directory Name already exists.");
          } else {
            toast.error(resultMessage); // Fallback to show the actual message
          }
        } else {
          toast.success(selectedRow ? 'Documents Category Updated Successfully' : 'Documents Category Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadDocumentsCategorys();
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
      loadDocumentsCategorys();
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
                  { name: "category", label: "Category Type", placeholder: "Enter Category Type" },
                  { name: "directoryName", label: "Directory Name", placeholder: "Enter Directory Name" }
                ]}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setSearchFilters(filters);
                  setCurrentPage(1); // Reset to first page when filter is applied
                  loadDocumentsCategorys(1, filters); // pass filters to API
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1); // Reset to first page when filter is applied
                  loadDocumentsCategorys(1, {});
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
            {/* DocumentsCategoryDrawerForm Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
            {getViewOptions && (
              <DocumentsCategoryDrawerForm
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                SubCategoryPermission={SubCategoryPermission}
                // title={selectedRow ? "Edit DocumentsCategory" : "Add DocumentsCategory"}
                title={
                  <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                    <Typography variant="h6" sx={{ fontSize: 16 }}>
                      Documents Category Details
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
                isEditMode={!!selectedRow} // true when editing, false when adding - Documents Category tab only shows in edit mode
                detailsContent={
                  <DetailsContentForm
                    fields={[
                      {
                        name: "category",
                        label: (
                          <span>
                            Category Type <span style={{ color: "red" }}>*</span>
                          </span>
                        ),
                        placeholder: "Enter Category Type",
                        maxLength: 100,
                        onInput: (e) => {
                          if (e.target.value.length > 100) {
                            e.target.value = e.target.value.slice(0, 100);
                          }
                        }
                      },
                      {
                        name: "directoryName",
                        label: (
                          <span>
                            Directory Name <span style={{ color: "red" }}>*</span>
                          </span>
                        ),
                        placeholder: "Enter Directory Name",
                        maxLength: 15,
                        onInput: (e) => {
                          if (e.target.value.length > 15) {
                            e.target.value = e.target.value.slice(0, 15);
                          }
                        }
                      },
                    ]}
                    initialValues={{
                      category: selectedRow?.category || '',
                      directoryName: selectedRow?.directoryName || '',
                      categoryID: selectedRow?.categoryID
                    }}
                    onSubmit={handleSave}
                    loading={loading}
                    submitLabel="Save"
                    hideSaveButton={!!selectedRow} // Hide Save button and mandatory text when editing
                    canDelete={canDelete}
                    isEdit={!!selectedRow}    // Add this line
                    canAdd={canAdd}           // Add this line
                    canEdit={canEdit}
                  />
                }
                checklistMakerContent={
                  <DocumentsCategoryTabContent
                    categoryID={selectedRow?.categoryID}
                    SubCategoryPermission={SubCategoryPermission}
                  />
                }
               historyContent={
                 selectedRow ? (
                   <GeneralInfo_History
                     auditType="DocumentsCategory"
                     refId={selectedRow?.categoryID}
                   />
                 ) : null
               }
              />
            )}
            {/* DocumentsCategoryDrawerForm Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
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

export default DocumentsCategory;