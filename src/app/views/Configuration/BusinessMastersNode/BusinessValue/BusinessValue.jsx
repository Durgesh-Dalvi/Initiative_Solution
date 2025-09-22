import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import ConfigSearchAdvanceForm from 'app/hooks/CRUD/ConfigSearchAdvanceForm';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import DetailsContentForm from 'app/hooks/CRUD/detailsContentForm';
import ConfigHistoryTable from 'app/hooks/CRUD/ConfigHistoryTable';
import config from './BusinessValueConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { PrimaryButton } from "@fluentui/react";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Gauri for Role Access on 01 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const BusinessValue = () => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  // For Filter Section 
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Added by Gauri for Role Access on 01 Sep 2025
  const tagId = tagMappings["Business Value"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setShowDeleteModal(false);
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";

    try {
      const params = {
        BuisnessValueID: itemToDelete.buisnessValueID,
        UserName: userName,
      };

      const response = await AxiosInstance1.delete(config.api.delete, { params });

      // if (response && (response.status === 200 || response.status === 204)) {
      //   toast.success('Business Value deleted successfully.');
      //   setShowDeleteModal(false);
      //   setItemToDelete(null);
      //   await loadBusinessValues(); // Refresh the list
      // } else {
      //   toast.error('Failed to delete record');
      // }
      const resultMessage =
        response?.data?.Result?.[0]?.result ||
        response?.data?.data?.Result?.[0]?.result;

      console.log("Parsed result message:", resultMessage);

      if (resultMessage?.toLowerCase().includes("checklist item has been created")) {
        toast.error("Business Value cannot be deleted, since Checklist Item has been created for it.");
      } else if (response && (response.status === 200 || response.status === 204)) {
        toast.success("Business Value deleted successfully.");
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadBusinessValues(); // Refresh the list
      } else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error('Error deleting record');
    } finally {
      setLoading(false);
    }
  };
  // Table fetch
  const loadBusinessValues = async (page = currentPage, filters = searchFilters) => {
    try {
      const params = {
        PageNumber: page,
        PageSize: pagination.pageSize,
        ...filters,
      };
      const res = await AxiosInstance1.get(config.api.list, { params });
      const businessValues = res.data?.data?.businessValues || [];
      const mapped = businessValues.map(item => ({
        description: item.description, // Business Value
        businessValue: item.details,   // Description
        action: (
          <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            </Tooltip>
            {/* Added by Gauri for Role Access on 01 Sep 2025 */}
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
        pageSize: pageInfo.pageSize || 5,
      });
    } catch (error) {
      setData([]);
    }
  };

  useEffect(() => {
    loadBusinessValues(currentPage, searchFilters);
    // eslint-disable-next-line
  }, [currentPage, searchFilters]);

  // Function to check if any filters are currently applied
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  // Pagination
  const handlePreviousPage = () => setCurrentPage(p => Math.max(p - 1, 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(p + 1, pagination.totalPages));

  // Edit
  const handleEdit = (row) => {
    setSelectedRow({
      ...row,
      description: row.description,
      businessValue: row.details,
    });
    setDrawerOpen(true);
  };

  // Save (Add/Edit)
  const handleSave = async (formData) => {
    // Validation: Check if Business Value is empty
    if (!formData.description || formData.description.trim() === '') {
      toast.error('Business Value should not be left blank');
      return; // Stop execution if validation fails
    }
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    try {
      let response;
      if (selectedRow && selectedRow.buisnessValueID) {
        // Edit
        const params = {
          BuisnessValueID: selectedRow.buisnessValueID,
          Description: formData.description,
          Details: formData.businessValue,
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        // Add
        const params = {
          Description: formData.description,
          Details: formData.businessValue,
          UserName: userName,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.data?.Result?.[0]?.result;

        if (resultMessage && resultMessage.includes("already exists")) {
          toast.error("Business Value already exists.");
        } else {
          toast.success(selectedRow ? 'Business Value Updated Successfully' : 'Business Value Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadBusinessValues();
        }
      }

    } catch (error) {
      toast.error('Error saving data');
    } finally {
      setLoading(false);
    }
  };

  // Search/Filter
  const searchFields = [
    { type: "text", name: "description", label: "Business Value", placeholder: "Enter Business Value" },
    { type: "textarea", name: "businessValue", label: "Description", placeholder: "Enter Description" },
  ];

  const handleSearch = (formValues) => {
    // Map form fields to API params
    const filters = {};
    if (formValues.description) filters.Description = formValues.description;
    if (formValues.businessValue) filters.Details = formValues.businessValue;
    // Reset to first page when applying filters
    setCurrentPage(1);
    setSearchFilters(filters);
  };

  // Handle closing the search form
  const handleCloseSearchForm = () => {
    setShowSearchForm(false);
  };

  // Handle clearing filters
  const handleClearFilters = () => {
    setCurrentPage(1); // Reset to first page when clearing filters
    setSearchFilters({});
  };

  useEffect(() => {
    if (getViewOptions) {
      loadBusinessValues();
    }
    // eslint-disable-next-line
  }, [currentPage, getViewOptions]);

  return (
    <div className="p-3">
      {/* Added by Gauri for Role Access on 01 Sep 2025 */}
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
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <div><Typography variant="h4">{config.title}</Typography></div>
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

                {/* Added by Gauri for Role Access on 01 Sep 2025 */}
                {canAdd && (
                  <PrimaryButton color="primary" onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
                    Add
                  </PrimaryButton>
                )}
              </div>
            </Box>

            {/* Search/Filter Section */}
            {showSearchForm && (
              <ConfigSearchAdvanceForm
                fields={searchFields}
                onSearch={handleSearch}
                onClose={handleCloseSearchForm}
                onClearFilters={handleClearFilters}
                searchFilters={searchFilters}
              />
            )}

            {/* Table */}
            {getViewOptions && (
              <ConfigCrudTable columns={config.tableColumns} data={data} />
            )}

            {/* Drawer for Add/Edit */}
            <DrawerForm
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              // title={selectedRow ? "Edit Business Value" : "Add Business Value"}
              title={
                <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: 16 }}>
                    Business Value Details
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
                      name: "description",
                      // label: "Business Value",
                      label: (
                        <span>
                          Business Value <span style={{ color: "red" }}>*</span>
                        </span>
                      ),
                      placeholder: "Enter Business Value",
                      maxLength: 200,
                      onInput: (e) => {
                        if (e.target.value.length > 200) {
                          e.target.value = e.target.value.slice(0, 200);
                        }
                      }
                    },
                    {
                      name: "businessValue", label: "Description", type: "textarea", placeholder: "Enter Description",
                      maxLength: 1000,
                      onInput: (e) => {
                        if (e.target.value.length > 1000) {
                          e.target.value = e.target.value.slice(0, 1000);
                        }
                      }
                    }
                  ]}
                  initialValues={{
                    description: selectedRow?.description || '',
                    businessValue: selectedRow?.businessValue || '',
                    buisnessValueID: selectedRow?.buisnessValueID
                  }}
                  onSubmit={handleSave}
                  loading={loading}
                  submitLabel="Save"
                  isEdit={!!selectedRow}    // Added by Gauri for Role Access on 01 Sep 2025
                  canAdd={canAdd}       // Added by Gauri for Role Access on 01 Sep 2025
                  canEdit={canEdit}     // Added by Gauri for Role Access on 01 Sep 2025
                />
              }
              historyContent={
                selectedRow ? (
                  <ConfigHistoryTable
                    auditType="Value"
                    refId={selectedRow?.buisnessValueID}
                    modifiedFields={["Business Value", "Description"]}
                    modifiedByOptions={["Admin", "User1"]}
                  />
                ) : null
              }
            />

            {/* Pagination */}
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

export default BusinessValue;