import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ChecklistItemConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ChecklistItemDrawerForm from './ChecklistItemDrawerForm';
import { PrimaryButton } from "@fluentui/react";
import { Dropdown } from "@fluentui/react";
import Config_ChecklistHistoryTable from "app/hooks/CRUD/Config_ChecklistHistoryTable";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
import { Table } from 'react-bootstrap';
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const ChecklistItem = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sectionFilter, setSectionFilter] = useState("");
  const [percentageOptions, setPercentageOptions] = useState([]);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [nextOrderNumber, setNextOrderNumber] = useState(0);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [approvePercentage, setApprovePercentage] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [show, setShow] = useState(true);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [answerSetOptions, setAnswerSetOptions] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [selectedAnswerSet, setSelectedAnswerSet] = useState(null);
  const [answerSetPreview, setAnswerSetPreview] = useState([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [previewPagination, setPreviewPagination] = useState({ totalPages: 1, pageSize: 5, totalRecords: 0 });
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Checklist Item"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Get Answer Set Preview permissions
  // const answerSetTagId = tagMappings["Answer Set Preview"];
  const { getViewOptions: getAnswerSetViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  // const answerSetViewPermission = getAnswerSetViewOptions && getAnswerSetViewOptions[0] ? getAnswerSetViewOptions[0] : {};
  // const { a: canAddAnswerSet, e: canEditAnswerSet, d: canDeleteAnswerSet, v: canViewAnswerSet } = answerSetViewPermission;

  // Added by Gauri for Role Access on 02 Sep 2025
  const AnsSetPermission = getAnswerSetViewOptions?.[1] || {};

  const handleToggleNote = () => {
    setShow(!show);
  }
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  const handlePreviousPage = () => {
    const newPage = Math.max(currentPage - 1, 1);
    setCurrentPage(newPage);
    loadChecklistItems(newPage, { ...searchFilters, topSection: sectionFilter });
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    loadChecklistItems(newPage, { ...searchFilters, topSection: sectionFilter });
  };
  const handleEdit = (row) => {
    console.log('Edit row data:', row); // Debug log
    console.log('Available section options:', sectionOptions); // Debug log
    console.log('Available answer set options:', answerSetOptions); // Debug log

    const sectionValue = row.sectionID || row.section;     // Added by Gauri to fix dropdown value issue on 08 Sep 2025
    const answerSetValue = row.answerSet || row.answerSetID;

    console.log('Section value from row:', sectionValue); // Debug log
    console.log('Answer Set value from row:', answerSetValue); // Debug log

    setSelectedRow({
      ...row,
      QuestionCode: row.questionCode || row.QuestionCode || row.questionID,   // handle multiple cases
      section: sectionValue,             // handle both section and sectionID
      answerSet: answerSetValue,         // handle both answerSet and answerSetID
    });
    // Reset dropdown selections to match the row data
    // setSelectedSection(sectionValue);
    // setSelectedAnswerSet(answerSetValue);

    // Added by Gauri to fix dropdown value issue on 08 Sep 2025
    setSelectedSection(sectionValue != null ? String(sectionValue) : null);
    setSelectedAnswerSet(answerSetValue != null ? String(answerSetValue) : null);

    setDrawerOpen(true);
  };

  const loadChecklistItems = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNo: page, UserName: userName, ...filters };
      if (filters.isActive) params.IsActive = filters.isActive;

      // Handle top section filter - convert to SectionID
      if (filters.topSection) {
        params.SectionID = filters.topSection; // top filter takes priority
        delete params.section; // Remove any section text value
      }

      // Convert Section dropdown selection to SectionID
      if (filters.section) {
        params.SectionID = filters.section; // section filter already contains the ID
        delete params.section; // Remove text value
      }

      // Convert Answer Set dropdown selection to AnswerSetID
      if (filters.answerSet) {
        params.AnswerSetID = filters.answerSet; // answerSet filter already contains the ID
        delete params.answerSet; // Remove text value
      }

      // Map Checklist Item Code filter to API expected parameter
      if (filters.QuestionCode) {
        params.ChecklistItemCode = filters.QuestionCode;
        delete params.QuestionCode;
      }

      const res = await AxiosInstance1.get(config.api.list, { params });

      const ChecklistItemDefinitions = res.data?.data || [];
      console.log('API Response data:', ChecklistItemDefinitions); // Debug log
      const mapped = ChecklistItemDefinitions.map(item => {
        const matchedOption = percentageOptions.find(
          opt => String(opt.key) === String(item.approvePercentage)
        );

        return {
          ...item,
          orderNumber: item.orderNumber,
          checklistItem: item.checklistItem,
          questionCode: item.questionCode || item.QuestionCode || item.questionID, // handle multiple cases
          isActive: item.isActive === true ? 'Yes' : 'No',
          section: item.section || item.sectionID, // handle both section and sectionID
          answerSet: item.answerSet || item.answerSetID, // handle both answerSet and answerSetID
          note: item.note,
          action: (
            <>
              <Tooltip title="Edit">
                <IconButton size="small" onClick={() => handleEdit(item)}>
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              {canDelete && (
                <Tooltip title="Delete">
                  <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
                </Tooltip>
              )}
            </>
          ),
        };
      });

      setData(mapped);

      const pageInfo = res.data?.pagination?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

      // ✅ Fix orderNumberEntity handling (auto-increment for Add view)
      const orderNumberEntity = res.data?.orderNumberEntity?.[0];
      if (orderNumberEntity && orderNumberEntity.orderNumber !== undefined) {
        setNextOrderNumber(orderNumberEntity.orderNumber + 1);
      }

    } catch (error) {
      console.error("Error loading priorities", error);
      setData([]);
    }
  };

  const loadDropdownOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;
      const sectionRes = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { userID: userID, FieldName: 'section_name' }
      });
      const sectionList = sectionRes.data?.data?.listInitiativeDetailDropDownEntity || [];
      const sectionOptionsMapped = sectionList.map(item => ({ key: item.id, text: item.name }));
      setSectionOptions(sectionOptionsMapped);
      console.log('Section Options:', sectionOptionsMapped); // Debug log

      const answerSetRes = await AxiosInstance1.get('/api/InitiativeDetail/GetDropDownDetails', {
        params: { userID: userID, FieldName: 'section_name_Add' }
      });
      const answerSetList = answerSetRes.data?.data?.listInitiativeDetailDropDownEntity || [];
      const answerSetOptionsMapped = answerSetList.map(item => ({ key: item.id, text: item.name }));
      setAnswerSetOptions(answerSetOptionsMapped);
      console.log('Answer Set Options:', answerSetOptionsMapped); // Debug log
    } catch (error) {
      console.error('Error loading dropdown options:', error);
      setSectionOptions([]);
      setAnswerSetOptions([]);
    }
  };

  const loadAnswerSetPreview = async (questionId, page = previewPage) => {
    try {
      const params = {
        QuestionID: questionId,
        PageNo: page,
        PageSize: previewPagination.pageSize,
      };
      const res = await AxiosInstance1.get('/api/ChecklistMasters/GetAnswerSetPreview', { params });
      setAnswerSetPreview(res.data?.data || res.data || []);
      const pageInfo = res.data?.pagination?.[0] || res.data?.paginationEntities?.[0] || {};
      setPreviewPagination(prev => ({
        totalRecords: pageInfo.totalRecords || prev.totalRecords || 0,
        totalPages: pageInfo.totalPages || prev.totalPages || 1,
        pageSize: pageInfo.pageSize || prev.pageSize || 5,
      }));
    } catch (error) {
      console.error('Error loading answer set preview:', error);
      setAnswerSetPreview([]);
    }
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
        QuestionID: itemToDelete.questionID,
      };

      const response = await AxiosInstance1.delete(config.api.delete, { params });
      if (response && response.status === 200) {
        const apiResult =
          response.data?.data?.ResultModel?.[0]?.result ||
          response.data?.Result?.[0]?.result;
        
        if (apiResult === "Deleted") {
          toast.success("Checklist Item deleted successfully.");
          setShowDeleteModal(false);
          loadChecklistItems(1, { ...searchFilters });
        } else if (apiResult) {
          let customMessage = apiResult;
          // let customMessage = "";

          // Customize specific API message
          if (apiResult === "Cannot delete: Checklist Item is already in use") {
            customMessage = "Cannot delete Checklist Item is already in use";
            setShowDeleteModal(false);
          }
          setShowDeleteModal(false);
          // Show toast with custom message
          toast.error(customMessage);
        } else {
          toast.success("Checklist Item deleted successfully.");
          setShowDeleteModal(false);
          loadChecklistItems(1, { ...searchFilters });
          setItemToDelete(null);
          // ✅ Fix: Pass current filters including topSection filter when refreshing
          await loadChecklistItems(currentPage, { ...searchFilters, topSection: sectionFilter });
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

  const handleSave = async (formData) => {
    if (!formData.checklistItem || formData.checklistItem.trim() === '') {
      toast.error('Checklist Item should not be left blank');
      return;
    }
    if (!formData.QuestionCode || formData.QuestionCode.trim() === '') {
      toast.error('Checklist Item Code should not be left blank');
      return;
    }
    if (formData.section === undefined || formData.section === null || formData.section === '') {
      toast.error('Section should not be left blank');
      return;
    }
    if (formData.answerSet === undefined || formData.answerSet === null || formData.answerSet === '') {
      toast.error('Answer Set should not be left blank');
      return;
    }
    setLoading(true);
    try {
      let response;
      if (selectedRow && selectedRow.questionID) {
        // ✅ EDIT (PUT)
        const params = {
          QuestionID: selectedRow.questionID,
          ChecklistItem: formData.checklistItem,
          QuestionCode: formData.QuestionCode,
          CategoryID: formData.section,
          AnswerSetID: formData.answerSet,
          Note: formData.note,
          ModifiedBy: userdata?.userName
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        // ✅ ADD (POST)
        const params = {
          ChecklistItem: formData.checklistItem,
          QuestionCode: formData.QuestionCode,
          CategoryID: formData.section,
          AnswerSetID: formData.answerSet,
          Note: formData.note,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
      if (response && (response.status === 200 || response.status === 201)) {
        // Try to extract message from both possible shapes
        const apiResult =
          response.data?.data?.ResultModel?.[0]?.result ||   // ✅ Your actual response format
          response.data?.data?.Result?.[0]?.result ||        // fallback shape
          response.data?.Result?.[0]?.result ||              // fallback shape
          response.data?.data?.[0]?.result;                  // fallback shape

        console.log('API Result:', apiResult); // Debug log

        if (apiResult && (apiResult.toLowerCase().includes("already exists") || apiResult.toLowerCase().includes("checklist item code already exists"))) {
          // Show the exact API message for better user feedback
          toast.error(apiResult); // Show the exact API message
        } else {
          toast.success(
            selectedRow ? "Checklist Item Updated Successfully" : "Checklist Item Saved Successfully"
          );
          setDrawerOpen(false);
          setSelectedRow(null);
          // ✅ Fix: Pass current filters including topSection filter when refreshing
          await loadChecklistItems(currentPage, { ...searchFilters, topSection: sectionFilter });
        }

      } else {
        toast.error("Unexpected response from server");
      }
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error(`Server Error: ${error.response?.status || ''} - ${error.response?.data?.title || 'Validation error'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDropdownOptions();
    loadChecklistItems(currentPage, { ...searchFilters, topSection: sectionFilter });
  }, [currentPage, sectionFilter, searchFilters]);

  useEffect(() => {
    const questionId = selectedRow ? selectedRow.questionID : null;
    if (questionId) {
      setPreviewPage(1);
      loadAnswerSetPreview(questionId, 1);
    } else {
      setAnswerSetPreview([]);
    }
  }, [selectedRow]);

  // Update dropdown selections when options are loaded and selectedRow changes
  useEffect(() => {
    if (selectedRow && sectionOptions.length > 0 && answerSetOptions.length > 0) {
      const sectionValue = selectedRow.section || selectedRow.sectionID;
      const answerSetValue = selectedRow.answerSet || selectedRow.answerSetID;

      // Check if the values exist in the options
      const sectionExists = sectionOptions.some(opt => opt.key === sectionValue);
      const answerSetExists = answerSetOptions.some(opt => opt.key === answerSetValue);

      console.log('Setting dropdown values - Section:', sectionValue, 'Exists:', sectionExists);
      console.log('Setting dropdown values - Answer Set:', answerSetValue, 'Exists:', answerSetExists);

      if (sectionExists) {
        setSelectedSection(sectionValue);
      }
      if (answerSetExists) {
        setSelectedAnswerSet(answerSetValue);
      }
    }
  }, [selectedRow, sectionOptions, answerSetOptions]);
  useEffect(() => {
    if (getViewOptions) {
      loadChecklistItems([]);
    }
  }, [currentPage, getViewOptions]);
  useEffect(() => {
    if (getAnswerSetViewOptions) {
      loadAnswerSetPreview([]);
    }
  }, [currentPage, getAnswerSetViewOptions]);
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
            {/* Header with filter + add */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div className='row'>
                  <div className='col-sm-2 mt-2'>
                    <label className='form-label'>Section</label>
                  </div>
                  <div className='col-sm-8'>
                    <Dropdown
                      placeholder="Select Section"
                      selectedKey={sectionFilter}
                      options={[
                        { key: "", text: "Select Section" },
                        ...sectionOptions
                      ]}
                      styles={{ dropdown: { width: 210 } }}
                      onChange={(event, option) => {
                        setSectionFilter(option.key);
                        setCurrentPage(1);
                        // 🔹 Call API with ONLY top filter, without touching searchFilters
                        loadChecklistItems(1, { ...searchFilters, topSection: option.key });
                      }}
                    />
                  </div>
                </div>
              </div>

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
                  <PrimaryButton onClick={() => {
                    setSelectedRow(null);
                    setDrawerOpen(true);
                    setSelectedSection(null);
                    setSelectedAnswerSet(null);
                  }}>
                    Add
                  </PrimaryButton>
                )}
              </div>
            </Box>

            {/* Advanced Filter Section */}
            {showSearchForm && (
              <ConfigSearchAdvanceForm
                fields={[
                  { name: "checklistItem", label: "Checklist Item", placeholder: "Enter Checklist Item" },
                  { name: "QuestionCode", label: "Checklist Item Code", placeholder: "Enter Checklist Item Code" },
                  {
                    name: "section",
                    label: "Section",
                    type: "dropdown",
                    placeholder: "Select Section",
                    options: sectionOptions
                  },
                  {
                    name: "answerSet",
                    label: "Answer Set",
                    type: "dropdown",
                    placeholder: "Select Answer Set",
                    options: answerSetOptions
                  },
                  { name: "note", label: "Notes", type: "textarea", placeholder: "Enter Notes" },
                ]}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setSearchFilters(filters);
                  setCurrentPage(1);
                  loadChecklistItems(1, filters);
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1);
                  // Preserve the top filter when clearing search filters
                  loadChecklistItems(1, { topSection: sectionFilter });
                }}
                onClose={() => setShowSearchForm(false)}
              />
            )}

            {/* Table */}
            {getViewOptions && (
              <ConfigCrudTable columns={config.tableColumns} data={data} />
            )}

            {/* Drawer Form with Answer Set Preview */}
            <ChecklistItemDrawerForm
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              AnsSetPermission={AnsSetPermission}
              title={
                <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: 16 }}>
                    Checklist Item Details
                  </Typography>
                  <Tooltip title="Close">
                    <IconButton onClick={() => setDrawerOpen(false)} sx={{ position: "absolute", top: 8, right: 8 }}>
                      <CloseIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              }
              detailsContent={
                <div style={{ padding: '20px' }}>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = {
                      checklistItem: e.target.checklistItem.value,
                      QuestionCode: e.target.QuestionCode.value,
                      isActive: e.target.isActive ? e.target.isActive.checked : true,
                      // section: selectedRow ? selectedRow.section : selectedSection,
                      // answerSet: selectedRow ? selectedRow.answerSet : selectedAnswerSet,
                      section: selectedSection,       // ✅ always use state
                      answerSet: selectedAnswerSet, 
                      note: e.target.note ? e.target.note.value : selectedRow?.note || '',
                      questionID: selectedRow?.questionID
                    };
                    handleSave(formData);
                  }}>
                    {/* Save Button */}
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      {((!selectedRow && canAdd) || (selectedRow && canEdit)) && (
                        <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
                          Save
                        </PrimaryButton>
                      )}
                    </div>
                    <div className="col-sm-12 text-end form-group">
                      <label className="form-label IM_label">
                        (<span style={{ color: "red" }}>*</span> Mandatory)
                      </label>
                    </div>
                    {/* Top Row */}
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                          Checklist Item <span style={{ color: 'red' }}>*</span>
                        </label>
                        <input
                          type="text"
                          name="checklistItem"
                          defaultValue={selectedRow?.checklistItem || ''}
                          placeholder="Enter Checklist Item"
                          maxLength={200}   // restricts max characters
                          onInput={(e) => {
                            if (e.target.value.length > 200) {
                              e.target.value = e.target.value.slice(0, 200);
                            }
                          }}
                          style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                          Checklist Item Code <span style={{ color: 'red' }}>*</span>
                        </label>
                        <input
                          type="text"
                          name="QuestionCode"
                          // defaultValue={selectedRow?.QuestionCode || ''}
                          defaultValue={selectedRow?.checklistItemCode || ''}
                          placeholder="Enter Checklist Item Code"
                          maxLength={5}   // restricts max characters
                          onInput={(e) => {
                            if (e.target.value.length > 10) {
                              e.target.value = e.target.value.slice(0, 10);
                            }
                          }}
                          style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                          Section <span style={{ color: 'red' }}>*</span>
                        </label>
                        <Dropdown
                          placeholder="Select Section"
                          options={[
                            { key: "", text: "Select Section" },
                              ...sectionOptions
                            ]}
                          // selectedKey={selectedRow ? selectedRow.section : selectedSection}
                          selectedKey={selectedSection} 
                          styles={{ dropdown: { width: '305px' } }}  // Modify width by Gauri to fix UI issue on 10 Sep 2025
                          onChange={(e, option) => setSelectedSection(option?.key || null)}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                          Answer Set <span style={{ color: 'red' }}>*</span>
                        </label>
                        <Dropdown
                          placeholder="Select Answer Set"
                          options={[
                            { key: "", text: "Select Answer Set" },
                            ...answerSetOptions
                          ]}
                          // selectedKey={selectedRow ? selectedRow.answerSet : selectedAnswerSet}
                          selectedKey={selectedAnswerSet}
                          styles={{ dropdown: { width: '100%' } }}
                          onChange={(e, option) => setSelectedAnswerSet(option?.key || null)}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                          Notes
                        </label>
                        <textarea
                          type="textarea"
                          name="note"
                          defaultValue={selectedRow?.note || ''}
                          placeholder="Enter Notes"
                          maxLength={500} 
                          rows={2}
                          style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                  </form>
                </div>
              }
              answerSetPreviewContent={
                selectedRow && canView ? ( // Show if user has Checklist Item view permission (since Answer Set Preview is a child)
                  <>
                    <Table striped responsive>
                      <thead>
                        <tr>
                          <th>Order In Which To Appear</th>
                          <th>Answer Option</th>
                          <th>Weightage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {answerSetPreview && answerSetPreview.length > 0 ? (
                          answerSetPreview.map((item, index) => (
                            <tr key={index}>
                              <td>{item.orderInWhichToAppear}</td>
                              <td>{item.answerDescription}</td>
                              <td>{item.wattage}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={3} align="center">
                              There are no items to show in this view.
                            </td>
                          </tr>
                        )}
                      </tbody>

                    </Table>
                    {/* Preview Pagination */}
                    <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
                      <IconButton onClick={() => { const p = Math.max(previewPage - 1, 1); setPreviewPage(p); if (selectedRow?.questionID) loadAnswerSetPreview(selectedRow.questionID, p); }} disabled={previewPage === 1}>
                        <ArrowBackIcon />
                      </IconButton>
                      <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                        Page {previewPage}
                      </Typography>
                      <IconButton onClick={() => { const p = previewPage + 1; if (p <= previewPagination.totalPages) { setPreviewPage(p); if (selectedRow?.questionID) loadAnswerSetPreview(selectedRow.questionID, p); } }} disabled={previewPage >= previewPagination.totalPages}>
                        <ArrowForwardIcon />
                      </IconButton>
                    </Box>
                  </>
                ) : null // Hide in add view
              }
              historyContent={
                selectedRow && canView ? (
                  <Config_ChecklistHistoryTable
                    auditType="ChecklistItem"
                    refId={selectedRow?.questionID}
                  />
                ) : null
              }
            />

            {/* Pagination */}
            <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
              <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                Page {currentPage}
              </Typography>
              <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}>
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

export default ChecklistItem;
