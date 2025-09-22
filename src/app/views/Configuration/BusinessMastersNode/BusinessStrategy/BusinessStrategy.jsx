import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import ConfigSearchAdvanceForm from 'app/hooks/CRUD/ConfigSearchAdvanceForm';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import DetailsContentForm from 'app/hooks/CRUD/detailsContentForm';
import ConfigHistoryTable from 'app/hooks/CRUD/ConfigHistoryTable';
import config from './BusinessStrategyConfig';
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
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const BusinessStrategy = () => {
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
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Business Strategy"];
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
        strategicAlignmentID: itemToDelete.strategicAlignmentID,
        UserName: userName,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      const resultMessage = response?.data?.data?.ResultEntity?.[0]?.result;
  
      if (resultMessage?.includes("Checklist Item has been Created")) {
        toast.error("Business Strategy cannot be deleted, since Checklist Item has been created for it.");
      } else if (response && (response.status === 200 || response.status === 204)) {
        toast.success("Business Strategy deleted successfully.");
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadBusinessStrategys(); // Refresh the list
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
  
  // Table fetch
  const loadBusinessStrategys = async (page = currentPage, filters = searchFilters) => {
    try {
      const params = {
        PageNumber: page,
        PageSize: pagination.pageSize,
        ...(filters.details ? { BuissnessStratagy: filters.details } : {}),
        ...(filters.description ? { Description: filters.description } : {}),
      };
      const res = await AxiosInstance1.get(config.api.list, { params });
      const businessStrategys = res.data?.data?.BuissnessStrategyEntity || [];

      // ✅ Correct mapping here
      const mapped = businessStrategys.map(item => ({
        businessStrategy: item.details,     // Business Strategy
        description: item.description,      // Description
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
      const pageInfo = res.data?.data?.PaginationEntity?.[0] || {};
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
    loadBusinessStrategys(currentPage, searchFilters);
    // eslint-disable-next-line
  }, [currentPage, searchFilters]);

  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };
  
  const handlePreviousPage = () => setCurrentPage(p => Math.max(p - 1, 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(p + 1, pagination.totalPages));

  // Edit
  const handleEdit = (row) => {
    setSelectedRow({
      ...row,
      details: row.details,           // ✅ Fixed
      description: row.description,   // ✅ Fixed
    });
    setDrawerOpen(true);
  };

  // Save (Add/Edit)
  const handleSave = async (formData) => {
    if (!formData.details || formData.details.trim() === '') {
      toast.error('Business Strategy should not be left blank');
      return;
    }
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    try {
      let response;
      if (selectedRow && selectedRow.strategicAlignmentID) {
        const params = {
          strategicAlignmentID: selectedRow.strategicAlignmentID,
          Description: formData.description,
          Details: formData.details?.trim() || "-",
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        const params = {
          Description: formData.description,
          Details: formData.details,
          UserName: userName,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
      // if (response && (response.status === 200 || response.status === 201)) {
      //   const resultMessage = response.data?.data?.Result?.[0]?.result;
      //   if (resultMessage && resultMessage.includes("already exists")) {
      //     toast.error("Business Strategy already exists.");
      //   } else {
      //     toast.success(selectedRow ? 'Business Strategy Updated Successfully' : 'Business Strategy Saved Successfully');
      //     setDrawerOpen(false);
      //     setSelectedRow(null);
      //     await loadBusinessStrategys();
      //   }
      const resultMessage = response.data?.data?.ResultEntity?.[0]?.result;

      if (resultMessage && resultMessage.includes("already exists")) {
        toast.error(resultMessage); // shows "'Business Strategy' already exists."
      } else {
        toast.success(selectedRow ? 'Business Strategy Updated Successfully' : 'Business Strategy Saved Successfully');
        setDrawerOpen(false);
        setSelectedRow(null);
        await loadBusinessStrategys();
      }
    } catch (error) {
      toast.error('Error saving data');
    } finally {
      setLoading(false);
    }
  };

  // Search/Filter
  const searchFields = [
    { type: "text", name: "details", label: "Business Strategy", placeholder: "Enter Business Strategy" },
    { type: "textarea", name: "description", label: "Description", placeholder: "Enter Description" },
  ];

  const handleSearch = (formValues) => {
    setCurrentPage(1);
    setSearchFilters({
      details: formValues.details || "",
      description: formValues.description || ""
    });
  };
  
  const handleCloseSearchForm = () => {
    setShowSearchForm(false);
  };

  const handleClearFilters = () => {
    setCurrentPage(1);
    setSearchFilters({});
  };
  useEffect(() => {
    if (getViewOptions) {
      loadBusinessStrategys();
    }
    // eslint-disable-next-line
  }, [currentPage, getViewOptions]);

  return (
    // Added by Madhuri.K for Role Access on 02 Sep 2025
    <div className="p-3">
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
          {canAdd && (
          <PrimaryButton color="primary" onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
            Add
          </PrimaryButton>
          )}
        </div>
      </Box>

      {showSearchForm && (
        <ConfigSearchAdvanceForm
          fields={searchFields}
          onSearch={handleSearch}
          onClose={handleCloseSearchForm}
          onClearFilters={handleClearFilters}
          searchFilters={searchFilters}
        />
      )}

      {getViewOptions && (
        <ConfigCrudTable columns={config.tableColumns} data={data} />
      )}

      <DrawerForm
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
              Business Strategy Details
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
              { name: "details", 
                label: (
                  <span>
                    Business Strategy <span style={{ color: "red" }}>*</span>
                  </span>
                ),
                placeholder: "Enter Business Strategy",
                maxLength: 200,
                onInput: (e) => {
                  if (e.target.value.length > 200) {
                    e.target.value = e.target.value.slice(0, 200);
                  }
                }
              },
              { name: "description", label: "Description", type: "textarea", placeholder: "Enter Description",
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
              details: selectedRow?.details || '',
              strategicAlignmentID: selectedRow?.strategicAlignmentID
            }}
            onSubmit={handleSave}
            loading={loading}
            submitLabel="Save"
            isEdit={!!selectedRow}    // Added by Madhuri.K for Role Access on 02 Sep 2025
            canAdd={canAdd}       // Added by Madhuri.K for Role Access on 02 Sep 2025
            canEdit={canEdit}     // Added by Madhuri.K for Role Access on 02 Sep 2025
          />
        }
        historyContent={
          selectedRow ? (
            <ConfigHistoryTable
              auditType="Strategy"
              refId={selectedRow?.strategicAlignmentID}
              modifiedFields={["Business Strategy", "Description"]}
              modifiedByOptions={["Admin", "User1"]}
            />
          ) : null
        }
      />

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
    </div>
    </>
    )}
    </div>
  );
};

export default BusinessStrategy;
