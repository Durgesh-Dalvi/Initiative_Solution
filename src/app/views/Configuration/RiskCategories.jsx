import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import ConfigSearchAdvanceForm from 'app/hooks/CRUD/ConfigSearchAdvanceForm';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import DetailsContentForm from 'app/hooks/CRUD/detailsContentForm';
import ConfigHistoryTable from 'app/hooks/CRUD/ConfigHistoryTable';
import config from './RiskCategoriesConfig';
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
import Config_RiskHistory from 'app/hooks/CRUD/Config_RiskHistory';
import SearchIcon from "../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../assets/img/searchlist-red-icn.svg";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const RiskCategories = () => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Risk Categories"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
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
  //       RiskCategoryID: itemToDelete.riskCategoryID,
  //       UserName: userName,
  //     };  
      
  //     const response = await AxiosInstance1.delete(config.api.delete, { params });
      
  //     if (response && (response.status === 200 || response.status === 204)) {
  //       toast.success('Risk Category deleted successfully.');
  //       setShowDeleteModal(false);
  //       setItemToDelete(null);
  //       await loadRiskCategories(); // Refresh the list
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

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
  
    try {
      const params = {
        RiskCategoryID: itemToDelete.riskCategoryID,
        UserName: userName,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
  
      if (response && (response.status === 200 || response.status === 204)) {
        const resultMessage = response.data?.data?.Result?.[0]?.result;
  
        if (resultMessage && resultMessage.toLowerCase().includes("cannot be deleted")) {
          toast.error(resultMessage);   // show API error message
          setShowDeleteModal(false);
        } else {
          toast.success("Risk Category deleted successfully.");
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadRiskCategories(); // Refresh the list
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
  
  
  const loadRiskCategories = async (page = currentPage, filters = searchFilters) => {
    try {
      const params = {
        PageNumber: page,
        PageSize: pagination.pageSize,
        RiskCategory: filters.riskCategory, 
        ...filters,
      };
      const res = await AxiosInstance1.get(config.api.list, { params });
      const riskCategories = res.data?.data?.riskCategorylists || [];
      const mapped = riskCategories.map(item => ({
        riskCategory: item.riskCategory,
        action: (
          <>
            <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            {canDelete && (
              <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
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
    loadRiskCategories(currentPage, searchFilters);
    // eslint-disable-next-line
  }, [currentPage, searchFilters]);

  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  const handlePreviousPage = () => setCurrentPage(p => Math.max(p - 1, 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(p + 1, pagination.totalPages));

  const handleEdit = (row) => {
    setSelectedRow({
      ...row,
      riskCategory: row.riskCategory,
    });
    setDrawerOpen(true);
  };

  // const handleSave = async (formData) => {
  //   if (!formData.riskCategory || formData.riskCategory.trim() === '') {
  //     toast.error('Risk Category should not be left blank');
  //     return;
  //   }
  //   setLoading(true);
  //   const userdata = JSON.parse(sessionStorage.getItem("user"));
  //   const userName = userdata?.userName || "Admin";
  //   try {
  //     let response;
  //     if (selectedRow && selectedRow.riskCategoryID) {
  //       // Edit
  //       const params = {
  //         RiskCategoryID: selectedRow.riskCategoryID,
  //         RiskCategory: formData.riskCategory,
  //         UserName: userName,
  //       };
  //       response = await AxiosInstance1.put(config.api.edit, null, { params });
  //     } else {
  //       // Add
  //       const params = {
  //         RiskCategory: formData.riskCategory,
  //         UserName: userName,
  //       };
  //       response = await AxiosInstance1.post(config.api.add, null, { params });
  //     }
  //     if (response && (response.status === 200 || response.status === 201)) {
  //       toast.success(selectedRow ? 'Risk Category Update Successfully' : 'Risk Category Save Successfully');
  //       setDrawerOpen(false);
  //       setSelectedRow(null);
  //       await loadRiskCategories();
  //     }
  //   } catch (error) {
  //     toast.error('Error saving data');
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleSave = async (formData) => {
    if (!formData.riskCategory || formData.riskCategory.trim() === '') {
      toast.error('Risk Category should not be left blank');
      return;
    }
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
  
    try {
      let response;
      if (selectedRow && selectedRow.riskCategoryID) {
        // Edit
        const params = {
          RiskCategoryID: selectedRow.riskCategoryID,
          RiskCategory: formData.riskCategory,
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        // Add
        const params = {
          RiskCategory: formData.riskCategory,
          UserName: userName,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
  
      // ✅ Fix: extract message correctly
      const resultMessage = response?.data?.data?.Result?.[0]?.result;
  
      // if (resultMessage) {
      //   if (resultMessage.toLowerCase().includes("already exists")) {
      //     toast.error("'Risk Category' already exists.");
      //   } else if (resultMessage.toLowerCase().includes("successfully")) {
      //     toast.success(resultMessage);
      //     setDrawerOpen(false);
      //     setSelectedRow(null);
      //     await loadRiskCategories();
      //   } else {
      //     toast.error(resultMessage);
      //   }
      // } else {
      //   toast.success(
      //     selectedRow
      //       ? "Risk Category Updated Successfully"
      //       : "Risk Category Saved Successfully"
      //   );
      //   setDrawerOpen(false);
      //   setSelectedRow(null);
      //   await loadRiskCategories();
      // }
      if (resultMessage) {
        const lowerMsg = resultMessage.toLowerCase();
      
        if (lowerMsg.includes("already exists")) {
          toast.error("'Risk Category' already exists.");
        } else if (lowerMsg.includes("inserted successfully")) {
          toast.success("Risk Category Saved Successfully");
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadRiskCategories();
        } else if (lowerMsg.includes("updated successfully")) {
          toast.success("Risk Category Updated Successfully");
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadRiskCategories();
        } else {
          toast.error(resultMessage);
        }
      } else {
        toast.success(
          selectedRow
            ? "Risk Category Updated Successfully"
            : "Risk Category Saved Successfully"
        );
        setDrawerOpen(false);
        setSelectedRow(null);
        await loadRiskCategories();
      }
      
    } catch (error) {
      const apiMessage = error?.response?.data?.data?.Result?.[0]?.result;
      toast.error(apiMessage || "Error saving data");
    } finally {
      setLoading(false);
    }
  };
  
  // const handleSave = async (formData) => {
  //   if (!formData.riskCategory || formData.riskCategory.trim() === '') {
  //     toast.error('Risk Category should not be left blank');
  //     return;
  //   }
  
  //   setLoading(true);
  //   const userdata = JSON.parse(sessionStorage.getItem("user"));
  //   const userName = userdata?.userName || "Admin";
  
  //   try {
  //     let response;
  //     if (selectedRow && selectedRow.riskCategoryID) {
  //       // Edit
  //       const params = {
  //         RiskCategoryID: selectedRow.riskCategoryID,
  //         RiskCategory: formData.riskCategory,
  //         UserName: userName,
  //       };
  //       response = await AxiosInstance1.put(config.api.edit, null, { params });
  //     } else {
  //       // Add
  //       const params = {
  //         RiskCategory: formData.riskCategory,
  //         UserName: userName,
  //       };
  //       response = await AxiosInstance1.post(config.api.add, null, { params });
  //     }
  
  //     // ✅ Fix: extract message correctly
  //     const resultMessage = response?.data?.data?.Result?.[0]?.result;
  
  //     if (resultMessage) {
  //       if (resultMessage.toLowerCase().includes("already exists")) {
  //         toast.error("'Risk Category' already exists.");
  //       } else {
  //         toast.error(resultMessage);
  //       }
  //     } else {
  //       toast.success(
  //         selectedRow
  //           ? "Risk Category Updated Successfully"
  //           : "Risk Category Saved Successfully"
  //       );
  //       setDrawerOpen(false);
  //       setSelectedRow(null);
  //       await loadRiskCategories();
  //     }
  //   } catch (error) {
  //     const apiMessage = error?.response?.data?.data?.Result?.[0]?.result;
  //     toast.error(apiMessage || "Error saving data");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  
  
  
  
  
  const searchFields = [
    { type: "text", name: "riskCategory", label: "Risk Category", placeholder: "Enter Risk Category" },
  ];

  const handleSearch = (formValues) => {
    const filters = {};
    if (formValues.riskCategory) filters.RiskCategory = formValues.riskCategory;
    setCurrentPage(1);
    //  setSearchFilters(filters);
    setSearchFilters(formValues);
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
      loadRiskCategories();
    }
    // eslint-disable-next-line
  }, [getViewOptions]);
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
          <PrimaryButton onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
            Add
          </PrimaryButton>
          )}
        </div>
      </Box>

      {/* Search/Filter Section */}
      {showSearchForm && (
        <ConfigSearchAdvanceForm
          key={JSON.stringify(searchFilters)} 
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
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
            Risk Category Details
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
              { name: "riskCategory", label: <span>Risk Category <span style={{ color: "red" }}>*</span></span>, placeholder: "Enter Risk Category",
                maxLength: 200,
                onInput: (e) => {
                  if (e.target.value.length > 200) {
                    e.target.value = e.target.value.slice(0, 200);
                  }
                }
              },
            ]}
            initialValues={{
              riskCategory: selectedRow?.riskCategory || '',
              riskCategoryID: selectedRow?.riskCategoryID
            }}
            onSubmit={handleSave}
            loading={loading}
            submitLabel="Save"
            canDelete={canDelete}
            isEdit={!!selectedRow}    // Add this line
            canAdd={canAdd}           // Add this line
            canEdit={canEdit}  
          />
        }
        historyContent={
          selectedRow && selectedRow.riskCategoryID ? (
            <Config_RiskHistory
              auditType="RiskCategory"
              RiskCategoryID={selectedRow?.riskCategoryID}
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
    </>
    )}
    </div>
  );
};

export default RiskCategories;