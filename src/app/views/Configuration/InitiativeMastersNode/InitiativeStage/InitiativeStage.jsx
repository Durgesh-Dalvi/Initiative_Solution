// import React, { useEffect, useState } from 'react';
// import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
// import config from './InitiativeStageConfig';
// import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
// import { Box, IconButton, Typography, Tooltip } from "@mui/material";
// import ArrowBackIcon from '@mui/icons-material/ArrowBack';
// import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
// import EditIcon from '@mui/icons-material/Edit';
// import DrawerForm from 'app/hooks/CRUD/DrawerForm';
// import { PrimaryButton } from "@fluentui/react";
// import { Dropdown } from "@fluentui/react";
// import InitiativeMaster_History from "app/hooks/CRUD/InitiativeMaster_History";
// import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
// import { toast } from 'react-toastify';
// import CloseIcon from "@mui/icons-material/Close";
// import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
// import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
// import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
// import {  Stack, Text} from '@fluentui/react'
// // Added by Madhuri.K for Role Access on 02 Sep 2025
// import useGetViewOptions from "app/hooks/useGetViewOptions";
// import tagMappings from "app/TagNames/tag";

// const InitiativeStage = () => {
//   const [currentPage, setCurrentPage] = useState(1); 
//   const [activeFilter, setActiveFilter] = useState("");
//   const [percentageOptions, setPercentageOptions] = useState([]);
//   const [data, setData] = useState([]);
//   const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
//   const [drawerOpen, setDrawerOpen] = useState(false);
//   const [selectedRow, setSelectedRow] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [nextOrderNumber, setNextOrderNumber] = useState(0);
//   const userdata = JSON.parse(sessionStorage.getItem("user"));
//   const userID = userdata?.employeeId;
//   const [showSearchForm, setShowSearchForm] = useState(false);
//   const [searchFilters, setSearchFilters] = useState({});
//   const [approvePercentage, setApprovePercentage] = useState(null);
//   const [show, setShow] = useState(true);
//   // Added by Madhuri.K for Role Access on 02 Sep 2025
//   const tagId = tagMappings["Initiative Stage"];
//   const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
//   const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
//   const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
//   const hasAnyPermission = canAdd || canEdit || canDelete || canView;

//   const handleToggleNote = () => {
//     setShow(!show);
//   }
//   const hasActiveFilters = () => {
//     return Object.keys(searchFilters).some(key => {
//       const value = searchFilters[key];
//       return value !== null && value !== undefined && value !== '';
//     });
//   };

//   const handlePreviousPage = () => {
//     const newPage = Math.max(currentPage - 1, 1);
//     setCurrentPage(newPage);
//     loadInitiativeStages(newPage, { ...searchFilters, topActive: activeFilter });
//   };

//   const handleNextPage = () => {
//     const newPage = currentPage + 1;
//     setCurrentPage(newPage);
//     loadInitiativeStages(newPage, { ...searchFilters, topActive: activeFilter });
//   };

//   const handleEdit = (row) => {
//     // ✅ Match approvePercentage with dropdown key
//     const matchedOption = percentageOptions.find(
//       opt => String(opt.key) === String(row.approvePercentage)
//     );

//     setSelectedRow({
//       ...row,
//       requestStageID: row.requestStageID,
//       requestStage: row.requestStage,
//       description: row.description,
//       isActive: row.isActive ? 'Yes' : 'No',
//       orderNumber: row.orderNumber,
//       ApprovePercentage: matchedOption ? matchedOption.key : ''
//     });

//     setDrawerOpen(true);
//   };

//   const loadInitiativeStages = async (page = currentPage, filters = searchFilters) => {
//     try {
//       const userdata = JSON.parse(sessionStorage.getItem("user"));
//       const userName = userdata?.userName || "unknown";

//       const params = { PageNumber: page, UserName: userName, ...filters };
//       if (filters.isActive) params.IsActive = filters.isActive;
//       if (filters.topActive) params.IsActive = filters.topActive; // top filter takes priority
//       const res = await AxiosInstance1.get(config.api.list, { params });
  
//       const RequestStageDefinitions = res.data?.data?.requestStages || [];
//       const mapped = RequestStageDefinitions.map(item => {
//         const matchedOption = percentageOptions.find(
//           opt => String(opt.key) === String(item.approvePercentage)
//         );
        
//         return {
//           ...item,
//           orderNumber: item.orderNumber,
//           requestStage: item.requestStage,
//           isActive: item.isActive === true ? 'Yes' : 'No',
//           ApprovePercentage: matchedOption ? matchedOption.key : '',
//           action: (
//             <Tooltip title="Edit">
//               <IconButton size="small" onClick={() => handleEdit(item)}>
//                 <EditIcon fontSize="small" />
//               </IconButton>
//             </Tooltip>
//           ),
//         };
//       });
      
//       setData(mapped);

//       const pageInfo = res.data?.paginationEntities?.[0] || {};
//       setPagination({
//         totalRecords: pageInfo.totalRecords || 0,
//         totalPages: pageInfo.totalPages || 1,
//         pageSize: pageInfo.pageSize || 5
//       });

//       // ✅ Fix orderNumberEntity handling (auto-increment for Add view)
//       const orderNumberEntity = res.data?.orderNumberEntity?.[0]; 
//       if (orderNumberEntity && orderNumberEntity.orderNumber !== undefined) {
//         setNextOrderNumber(orderNumberEntity.orderNumber);
//       }

//     } catch (error) {
//       console.error("Error loading priorities", error);
//       setData([]);
//     }
//   };

//   const handleSave = async (formData) => {
//     if (!formData.requestStage || formData.requestStage.trim() === '') {
//       toast.error('Initiative Stage should not be left blank');
//       return;
//     }
//     if (!formData.ApprovePercentage) {
//       toast.error("Please select Percentage Approval");
//       return;
//     }
    
//     setLoading(true);
//     const userdata = JSON.parse(sessionStorage.getItem("user"));
//     const userName = userdata?.userName || "Admin";
//     try {
//       let response;
//       if (selectedRow && selectedRow.requestStageID) {
//         // ✅ EDIT (PUT)
//         const params = {  
//           requestStageID: selectedRow.requestStageID,
//           RequestStage: formData.requestStage,
//           Description: formData.description,
//           IsActive: !!formData.isActive,
//           orderNumber: formData.orderNumber,
//           ApprovePercentage: formData.ApprovePercentage,
//           UserName: userName,
//         };
//         response = await AxiosInstance1.put(config.api.edit, null, { params });
//       } else {
//         // ✅ ADD (POST)
//         const params = {
//           RequestStage: formData.requestStage,
//           Description: formData.description,
//           IsActive: !!formData.isActive,
//           orderNumber: formData.orderNumber,
//           ApprovePercentage: formData.ApprovePercentage,
//           UserName: userName,
//         };
//         response = await AxiosInstance1.post(config.api.add, null, { params });
//       }
      
//       // if (response && (response.status === 200 || response.status === 201)) {
//       //   const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
//       //   if (resultMessage && resultMessage.includes("already exists")) {
//       //     toast.error("Initiative Stage already exists.");
//       //   } else {
//       //     toast.success(selectedRow ? 'Initiative Stage Updated Successfully' : 'Initiative Stage Saved Successfully');
//       //     setDrawerOpen(false);
//       //     setSelectedRow(null);
//       //     await loadInitiativeStages();
//       //   }
//       // } else {
//       //   toast.error('Unexpected response from server');
//       // }
//       if (response && (response.status === 200 || response.status === 201)) {
//         // Try to extract message from both possible shapes
//         const apiResult =
//           response.data?.data?.Result?.[0]?.result ||   // ✅ Your actual response
//           response.data?.Result?.[0]?.result ||         // fallback shape
//           response.data?.data?.[0]?.result;             // fallback shape
      
//         // if (apiResult && apiResult.includes("already exists")) {
//         //   toast.error("Initiative Stage already exists");
//         //   // OR alert("Initiative Category already exists");  // if you want manual alert
//         // } 
//         // else {
//         //   toast.success(
//         //     selectedRow
//         //       ? "Initiative Stage Updated Successfully"
//         //       : "Initiative Stage Saved Successfully"
//         //   );
//         //   setDrawerOpen(false);
//         //   setSelectedRow(null);
//         //   await loadInitiativeStages();
//         // }
//         if (apiResult && apiResult.includes("Order Number already exists")) {
//           toast.error("Order Number already exists.");
//         } else if (apiResult && apiResult.includes("Initiative Stage already exists")) {
//           toast.error("Initiative Stage already exists.");
//         } else {
//           toast.success(
//             selectedRow
//               ? "Initiative Stage Updated Successfully"
//               : "Initiative Stage Saved Successfully"
//           );
//           setDrawerOpen(false);
//           setSelectedRow(null);
//           // Preserve current filters and page when refreshing after save
//           await loadInitiativeStages(currentPage, { ...searchFilters, topActive: activeFilter });
//         }
        
//       } else {
//         toast.error("Unexpected response from server");
//       }  
//     } catch (error) {
//       console.error("Error saving data:", error);
//       toast.error(`Server Error: ${error.response?.status || ''} - ${error.response?.data?.title || 'Validation error'}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loadPercentageApprovalOptions = async () => {
//     try {
//       const userdata = JSON.parse(sessionStorage.getItem("user"));
//       const userID = userdata?.employeeId;
  
//       const res = await AxiosInstance1.get(config.api.percentageApproval, {
//         params: { 
//           userID: userID,
//           FieldName: "approvereject_percentage"
//         }
//       });
  
//       const list = res.data?.data?.listInitiativeDetailDropDownEntity || [];
//       const mapped = list.map(item => ({
//         key: item.id,
//         text: item.name
//       }));
      
//       setPercentageOptions(mapped);
//     } catch (error) {
//       console.error("Error loading percentage approval options:", error);
//     }
//   };

//   // useEffect(() => {
//   //   loadInitiativeStages();
//   //   loadPercentageApprovalOptions();
//   // }, [currentPage]);
//   useEffect(() => {
//     loadInitiativeStages(currentPage, { ...searchFilters, topActive: activeFilter });
//     loadPercentageApprovalOptions();
//   }, [currentPage, activeFilter, searchFilters]);
//   useEffect(() => {
//     if (getViewOptions) {
//       loadInitiativeStages();
//     }
//     // eslint-disable-next-line
//   }, [currentPage, getViewOptions]);
  
//   return (
//     <div className="p-3">
//     {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
//     {!hasAnyPermission ? (
//       <div
//         className="text-center mt-4 py-2"
//         style={{ backgroundColor: "#F1F1F1" }}
//       >
//         You are not authorized to view this page.
//       </div>
//     ) : (
//       <>
//     <div className="container mt-2">
//       {/* Header with filter + add */}
//       <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
//         <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//           <div className='row'>
//             <div className='col-sm-2 mt-2'>
//               <label className='form-label'>Active</label>
//             </div>
//             <div className='col-sm-8'>
//               <Dropdown
//                 placeholder="Select Active"
//                 selectedKey={activeFilter}
//                 options={[
//                   { key: "", text: "Select Active" },
//                   { key: "true", text: "Yes" },
//                   { key: "false", text: "No" }
//                 ]}
//                 styles={{ dropdown: { width: 210 } }}
//                 onChange={(event, option) => {
//                   setActiveFilter(option.key);
//                   setCurrentPage(1);
//                   // 🔹 Call API with ONLY top filter, without touching searchFilters
//                   loadInitiativeStages(1, { ...searchFilters, topActive: option.key });
//                 }}
//               />
//             </div>
//           </div>
//         </div>

//         <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
//           {!hasActiveFilters() ? (
//             <Tooltip title="Search">
//               <img 
//                 src={SearchIcon} 
//                 alt="Search" 
//                 onClick={() => setShowSearchForm(prev => !prev)} 
//                 style={{ cursor: 'pointer' }} 
//               />
//             </Tooltip>
//           ) : (
//             <Tooltip title="Applied Filter">
//               <img 
//                 src={SearchRedIcon} 
//                 alt="Active Search" 
//                 onClick={() => setShowSearchForm(prev => !prev)} 
//                 style={{ cursor: 'pointer' }} 
//               />
//             </Tooltip>
//           )}
//           {canAdd && (    
//           <PrimaryButton onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
//             Add
//           </PrimaryButton>
//           )}
//         </div>
//       </Box>

//       {/* Advanced Filter Section */}
//       {showSearchForm && (
//         <ConfigSearchAdvanceForm
//           fields={[
//             { name: "requestStage", label: "Initiative Stage", placeholder: "Enter Initiative Stage" },
//             { name: "description", label: "Description", type: "textarea", placeholder: "Enter Description" },
//             { 
//               name: "isActive", 
//               label: "Active", 
//               type: "dropdown",
//               placeholder: "Select Status",
//               options: [
//                 { key: "true", text: "Yes" },
//                 { key: "false", text: "No" }
//               ]
//             },
//             { 
//               name: "ApprovePercentage", 
//               label: "Percentage Approval", 
//               type: "dropdown",
//               placeholder: "Select Percentage Approval",
//               options: percentageOptions
//             },
//             { name: "orderNumber", label: "Order Number", placeholder: "Enter Order Number" },
//           ]}
//           searchFilters={searchFilters}
//           onSearch={(filters) => {
//             setSearchFilters(filters);
//             setCurrentPage(1);
//             loadInitiativeStages(1, filters);
//           }}
//           onClearFilters={() => {
//             setSearchFilters({});
//             setCurrentPage(1);
//             // Preserve the top filter when clearing search filters
//             loadInitiativeStages(1, { topActive: activeFilter });
//           }}
//           onClose={() => setShowSearchForm(false)}
//         />
//       )}

//       {/* Table */}
//       {getViewOptions && (
//         <ConfigCrudTable columns={config.tableColumns} data={data} />
//       )}

//       {/* Drawer Form */}
//       <DrawerForm
//         open={drawerOpen}
//         onClose={() => setDrawerOpen(false)}
//         title={
//           <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
//             <Typography variant="h6" sx={{ fontSize: 16 }}>
//               Initiative Stage Details
//             </Typography>
//             <Tooltip title="Close">
//               <IconButton onClick={() => setDrawerOpen(false)} sx={{ position: "absolute", top: 8, right: 8 }}>
//                 <CloseIcon />
//               </IconButton>
//             </Tooltip>
//           </Box>
//         }
//         detailsContent={
//           <div style={{ padding: '20px' }}>
//             <form onSubmit={(e) => {
//               e.preventDefault();
//               const formData = {
//                 requestStage: e.target.requestStage.value,
//                 description: e.target.description.value,
//                 orderNumber: parseInt(e.target.orderNumber.value) || 0,
//                 isActive: e.target.isActive.checked,
//                 // ApprovePercentage: e.target.ApprovePercentage.value,
//                 // ApprovePercentage: approvePercentage, 
//                 ApprovePercentage: approvePercentage ?? selectedRow?.ApprovePercentage ?? null,
//                 requestStageID: selectedRow?.requestStageID
//               };
//               if (!formData.ApprovePercentage) {
//                 toast.error("Please select Percentage Approval");
//                 return;
//               }
//               handleSave(formData);
//             }}>
//               {/* Save Button */}
//               <div style={{ display: "flex", justifyContent: "flex-end" }}>
//                 {((!selectedRow && canAdd) || (selectedRow && canEdit)) && (
//                 <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
//                   Save
//                 </PrimaryButton>
//                 )}
//               </div>
//               <div className="col-sm-12 text-end form-group">
//                 <label className="form-label IM_label">
//                   (<span style={{ color: "red" }}>*</span> Mandatory)
//                 </label>
//               </div>
//               {/* Top Row */}
//               <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
//                 <div style={{ flex: 1 }}>
//                   <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
//                     Initiative Stage <span style={{ color: 'red' }}>*</span>
//                   </label>
//                   <input
//                     type="text"
//                     name="requestStage"
//                     defaultValue={selectedRow?.requestStage || ''}
//                     placeholder="Enter Initiative Stage"
//                     maxLength={50}   // restricts max characters
//                     onInput={(e) => {
//                       if (e.target.value.length > 50) {
//                         e.target.value = e.target.value.slice(0, 50);
//                       }
//                     }}
//                     style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
//                   />
//                 </div>
//                     {/* Top */}
//                 <div style={{ flex: 1 , marginTop: '25px'}}>
//                 <label style={{ color: '#333', fontSize: '14px', fontWeight: '500' }}>Active</label>
//                 <input type="checkbox" name="isActive" defaultChecked={selectedRow ? selectedRow.isActive === 'Yes' : true} style={{ marginLeft: '8px' }} />
                
//               </div>
        
//               </div>
//               {/* Middle Row */}
//               <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
//                 <div style={{ flex: 1 }}>
//                   <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>Description</label>
//                   <textarea
//                     name="description"
//                     defaultValue={selectedRow?.description || ''}
//                     placeholder="Enter Description"
//                     maxLength={1000}   // restricts max characters
//                     onInput={(e) => {
//                       if (e.target.value.length > 1000) {
//                         e.target.value = e.target.value.slice(0, 1000);
//                       }
//                     }}
//                     style={{ width: '100%', minHeight: '60px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' }}
//                   />
//                 </div>
//                 <div style={{ flex: 1 }}>
//                   <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
//                     Order Number <span style={{ color: 'red' }}>*</span>
//                   </label>
//                   <input
//                     type="text"
//                     name="orderNumber"
//                     defaultValue={selectedRow ? selectedRow.orderNumber : nextOrderNumber}
//                     disabled={true}
//                     placeholder="Enter Order Number"
//                     maxLength={8}
//                     onInput={(e) => {
//                       let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
//                       numericValue = numericValue.slice(0, 8); // Limit to 8 digits
                  
//                       // Prevent only "0" as input
//                       if (numericValue === "0") {
//                         numericValue = "";
//                       }
                  
//                       e.target.value = numericValue;
//                     }}
//                     style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: '#f5f5f5' }}
//                   />
//                 </div>
//                 </div>
//                 {/* Bottom */}
//                 <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
//                 <div style={{ flex: 1 ,gap: '20px',}}>
//                   <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
//                     Percentage Approval <span style={{ color: 'red' }}>*</span>
//                   </label>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '2px',}}>
//                     {/* <Dropdown
//                       name="ApprovePercentage"
//                       selectedKey={approvePercentage ?? selectedRow?.ApprovePercentage ?? null}
//                       placeholder="Select Percentage Approval"
//                       options={percentageOptions}
//                       onChange={(e, option) => {
//                         setApprovePercentage(option.key); // store the selected key in state
//                       }}
//                       styles={{
//                         root: { width: 220 },
//                         dropdown: { width: 220 },
//                         title: { width: '100%' }
//                       }}
//                     /> */}
//                     <Dropdown
//                       name="ApprovePercentage"
//                       selectedKey={approvePercentage}
//                       placeholder="Select Percentage Approval"
//                       options={percentageOptions}
//                       onChange={(e, option) => {
//                         setApprovePercentage(option.key);
//                       }}
//                       styles={{
//                         root: { width: 220 },
//                         dropdown: { width: 220 },
//                         title: { width: '100%' }
//                       }}
//                     />
                    
//                   </div>
//                   </div>
//                   </div>
//                   <div >
                    
//                                      <Text variant="small" className="" style={{ display: 'block', marginTop: 6 , color: '#284cb4', fontSize: '11px',}}>
//                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
//                        <Tooltip title="Note">
//                          <EmojiObjectsOutlinedIcon
//                            sx={{ fontSize: 22, color: 'orange', cursor: 'pointer' }}
//                            onClick={handleToggleNote}
//                          />
//                        </Tooltip>
//                        <strong>Approval gets first priority.</strong>
//                      </div>
//                      {show && (
//                        <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
//                          <li><strong>Any</strong> - Any one stake holder approves/rejects, stages is approved/rejected</li>
//                          <li><strong>One Fourth</strong> - 25% or more stake holders approves stage is approved, more than 75% rejects stage is rejected</li>
//                          <li><strong>Half</strong> - 50% stake holders approves stages is approved, and more than 50% rejects stage is rejected</li>
//                          <li><strong>Two Third</strong> - 66.66% or more stake holders approves stage is approved, More than 34% stake holders rejects stage is rejected</li>
//                          <li><strong>Three Fourth</strong> - 75% or more stake holders approves stage is approved, more than 25% stake holders rejects stage is rejected</li>
//                          <li><strong>All</strong> - All Approves approves stage, Stage is approved, any one rejects stage is rejected</li>
//                        </ul>
//                      )}
//                    </Text>
               
//               </div>
          
//             </form>
//           </div>
//         }
//         historyContent={
//           selectedRow ? (
//             <InitiativeMaster_History
//               auditType="Stage"
//               refId={selectedRow?.requestStageID}
//             />
//           ) : null
//         }
//       />

//       {/* Pagination */}
//       <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
//         <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
//           <ArrowBackIcon />
//         </IconButton>
//         <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
//           Page {currentPage}
//         </Typography>
//         <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}>
//           <ArrowForwardIcon />
//         </IconButton>
//       </Box>
//     </div>
//     </>
//     )}
//     </div>
//   );
// };
// export default InitiativeStage;
import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './InitiativeStageConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import { Dropdown } from "@fluentui/react";
import InitiativeMaster_History from "app/hooks/CRUD/InitiativeMaster_History";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import {  Stack, Text} from '@fluentui/react'
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const InitiativeStage = () => {
  const [currentPage, setCurrentPage] = useState(1); 
  const [activeFilter, setActiveFilter] = useState("");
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
  const [show, setShow] = useState(true);
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Initiative Stage"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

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
    loadInitiativeStages(newPage, { ...searchFilters, topActive: activeFilter });
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    loadInitiativeStages(newPage, { ...searchFilters, topActive: activeFilter });
  };

  const handleEdit = (row) => {
    // ✅ Match approvePercentage with dropdown key
    const matchedOption = percentageOptions.find(
      opt => String(opt.key) === String(row.approvePercentage)
    );

    setSelectedRow({
      ...row,
      requestStageID: row.requestStageID,
      requestStage: row.requestStage,
      description: row.description,
      isActive: row.isActive ? 'Yes' : 'No',
      orderNumber: row.orderNumber,
      ApprovePercentage: matchedOption ? matchedOption.key : ''
    });
    
    /* Added by Gauri to bind Percentage Approval value from API for Edit view on 04 Sep 2025 */
    setApprovePercentage(matchedOption ? matchedOption.key : null); {
    }
    setDrawerOpen(true);
  };

  const loadInitiativeStages = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNumber: page, UserName: userName, ...filters };
      if (filters.isActive) params.IsActive = filters.isActive;
      if (filters.topActive) params.IsActive = filters.topActive; // top filter takes priority
      const res = await AxiosInstance1.get(config.api.list, { params });
  
      const RequestStageDefinitions = res.data?.data?.requestStages || [];
      const mapped = RequestStageDefinitions.map(item => {
        const matchedOption = percentageOptions.find(
          opt => String(opt.key) === String(item.approvePercentage)
        );
        
        return {
          ...item,
          orderNumber: item.orderNumber,
          requestStage: item.requestStage,
          isActive: item.isActive === true ? 'Yes' : 'No',
          ApprovePercentage: matchedOption ? matchedOption.key : '',
          action: (
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ),
        };
      });
      
      setData(mapped);

      const pageInfo = res.data?.paginationEntities?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

      // ✅ Fix orderNumberEntity handling (auto-increment for Add view)
      const orderNumberEntity = res.data?.orderNumberEntity?.[0]; 
      if (orderNumberEntity && orderNumberEntity.orderNumber !== undefined) {
        setNextOrderNumber(orderNumberEntity.orderNumber);
      }

    } catch (error) {
      console.error("Error loading priorities", error);
      setData([]);
    }
  };

  const handleSave = async (formData) => {
    if (!formData.requestStage || formData.requestStage.trim() === '') {
      toast.error('Initiative Stage should not be left blank');
      return;
    }
    if (!formData.ApprovePercentage) {
      toast.error("Please select Percentage Approval");
      return;
    }
    
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    try {
      let response;
      if (selectedRow && selectedRow.requestStageID) {
        // ✅ EDIT (PUT)
        const params = {  
          requestStageID: selectedRow.requestStageID,
          RequestStage: formData.requestStage,
          Description: formData.description,
          IsActive: !!formData.isActive,
          orderNumber: formData.orderNumber,
          ApprovePercentage: formData.ApprovePercentage,
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        // ✅ ADD (POST)
        const params = {
          RequestStage: formData.requestStage,
          Description: formData.description,
          IsActive: !!formData.isActive,
          orderNumber: formData.orderNumber,
          ApprovePercentage: formData.ApprovePercentage,
          UserName: userName,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
      
      // if (response && (response.status === 200 || response.status === 201)) {
      //   const resultMessage = response.data?.data?.ResultModel?.[0]?.result;
      //   if (resultMessage && resultMessage.includes("already exists")) {
      //     toast.error("Initiative Stage already exists.");
      //   } else {
      //     toast.success(selectedRow ? 'Initiative Stage Updated Successfully' : 'Initiative Stage Saved Successfully');
      //     setDrawerOpen(false);
      //     setSelectedRow(null);
      //     await loadInitiativeStages();
      //   }
      // } else {
      //   toast.error('Unexpected response from server');
      // }
      if (response && (response.status === 200 || response.status === 201)) {
        // Try to extract message from both possible shapes
        const apiResult =
          response.data?.data?.Result?.[0]?.result ||   // ✅ Your actual response
          response.data?.Result?.[0]?.result ||         // fallback shape
          response.data?.data?.[0]?.result;             // fallback shape
      
        // if (apiResult && apiResult.includes("already exists")) {
        //   toast.error("Initiative Stage already exists");
        //   // OR alert("Initiative Category already exists");  // if you want manual alert
        // } 
        // else {
        //   toast.success(
        //     selectedRow
        //       ? "Initiative Stage Updated Successfully"
        //       : "Initiative Stage Saved Successfully"
        //   );
        //   setDrawerOpen(false);
        //   setSelectedRow(null);
        //   await loadInitiativeStages();
        // }
        if (apiResult && apiResult.includes("Order Number already exists")) {
          toast.error("Order Number already exists.");
        } else if (apiResult && apiResult.includes("Initiative Stage already exists")) {
          toast.error("Initiative Stage already exists.");
        } else {
          toast.success(
            selectedRow
              ? "Initiative Stage Updated Successfully"
              : "Initiative Stage Saved Successfully"
          );
          setDrawerOpen(false);
          setSelectedRow(null);
          // Preserve current filters and page when refreshing after save
          await loadInitiativeStages(currentPage, { ...searchFilters, topActive: activeFilter });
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

  const loadPercentageApprovalOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;
  
      const res = await AxiosInstance1.get(config.api.percentageApproval, {
        params: { 
          userID: userID,
          FieldName: "approvereject_percentage"
        }
      });
  
      const list = res.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mapped = list.map(item => ({
        key: item.id,
        text: item.name
      }));
      
      setPercentageOptions(mapped);
    } catch (error) {
      console.error("Error loading percentage approval options:", error);
    }
  };

  // useEffect(() => {
  //   loadInitiativeStages();
  //   loadPercentageApprovalOptions();
  // }, [currentPage]);
  useEffect(() => {
    loadInitiativeStages(currentPage, { ...searchFilters, topActive: activeFilter });
    loadPercentageApprovalOptions();
  }, [currentPage, activeFilter, searchFilters]);
  useEffect(() => {
    if (getViewOptions) {
      loadInitiativeStages();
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
      {/* Header with filter + add */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div className='row'>
            <div className='col-sm-2 mt-2'>
              <label className='form-label'>Active</label>
            </div>
            <div className='col-sm-8'>
              <Dropdown
                placeholder="Select Active"
                selectedKey={activeFilter}
                options={[
                  { key: "", text: "Select Active" },
                  { key: "true", text: "Yes" },
                  { key: "false", text: "No" }
                ]}
                styles={{ dropdown: { width: 210 } }}
                onChange={(event, option) => {
                  setActiveFilter(option.key);
                  setCurrentPage(1);
                  // 🔹 Call API with ONLY top filter, without touching searchFilters
                  loadInitiativeStages(1, { ...searchFilters, topActive: option.key });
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
          {/* Added by Gauri to set setApprovePercentage to 'Any' for Add view on 04 Sep 2025 */}
          {canAdd && (    
          <PrimaryButton onClick={() => { setSelectedRow(null); setApprovePercentage("0"); setDrawerOpen(true); }}>
            Add
          </PrimaryButton>
          )}
        </div>
      </Box>

      {/* Advanced Filter Section */}
      {showSearchForm && (
        <ConfigSearchAdvanceForm
          fields={[
            { name: "requestStage", label: "Initiative Stage", placeholder: "Enter Initiative Stage" },
            { name: "description", label: "Description", type: "textarea", placeholder: "Enter Description" },
            { 
              name: "isActive", 
              label: "Active", 
              type: "dropdown",
              placeholder: "Select Status",
              options: [
                { key: "true", text: "Yes" },
                { key: "false", text: "No" }
              ]
            },
            { 
              name: "ApprovePercentage", 
              label: "Percentage Approval", 
              type: "dropdown",
              placeholder: "Select Percentage Approval",
              options: percentageOptions
            },
            { name: "orderNumber", label: "Order Number", placeholder: "Enter Order Number" },
          ]}
          searchFilters={searchFilters}
          onSearch={(filters) => {
            setSearchFilters(filters);
            setCurrentPage(1);
            loadInitiativeStages(1, filters);
          }}
          onClearFilters={() => {
            setSearchFilters({});
            setCurrentPage(1);
            // Preserve the top filter when clearing search filters
            loadInitiativeStages(1, { topActive: activeFilter });
          }}
          onClose={() => setShowSearchForm(false)}
        />
      )}

      {/* Table */}
      {getViewOptions && (
        <ConfigCrudTable columns={config.tableColumns} data={data} />
      )}

      {/* Drawer Form */}
      <DrawerForm
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
              Initiative Stage Details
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
                requestStage: e.target.requestStage.value,
                description: e.target.description.value,
                orderNumber: parseInt(e.target.orderNumber.value) || 0,
                isActive: e.target.isActive.checked,
                // ApprovePercentage: e.target.ApprovePercentage.value,
                // ApprovePercentage: approvePercentage, 
                ApprovePercentage: approvePercentage ?? selectedRow?.ApprovePercentage ?? null,
                requestStageID: selectedRow?.requestStageID
              };
              if (!formData.ApprovePercentage) {
                toast.error("Please select Percentage Approval");
                return;
              }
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
                    Initiative Stage <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="requestStage"
                    defaultValue={selectedRow?.requestStage || ''}
                    placeholder="Enter Initiative Stage"
                    maxLength={50}   // restricts max characters
                    onInput={(e) => {
                      if (e.target.value.length > 50) {
                        e.target.value = e.target.value.slice(0, 50);
                      }
                    }}
                    style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>
                    {/* Top */}
                <div style={{ flex: 1 , marginTop: '25px'}}>
                <label style={{ color: '#333', fontSize: '14px', fontWeight: '500' }}>Active</label>
                <input type="checkbox" name="isActive" defaultChecked={selectedRow ? selectedRow.isActive === 'Yes' : true} style={{ marginLeft: '8px' }} />
                
              </div>
        
              </div>
              {/* Middle Row */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>Description</label>
                  <textarea
                    name="description"
                    defaultValue={selectedRow?.description || ''}
                    placeholder="Enter Description"
                    maxLength={1000}   // restricts max characters
                    onInput={(e) => {
                      if (e.target.value.length > 1000) {
                        e.target.value = e.target.value.slice(0, 1000);
                      }
                    }}
                    style={{ width: '100%', minHeight: '60px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                    Order Number <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="orderNumber"
                    defaultValue={selectedRow ? selectedRow.orderNumber : nextOrderNumber}
                    disabled={true}
                    placeholder="Enter Order Number"
                    maxLength={8}
                    onInput={(e) => {
                      let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                      numericValue = numericValue.slice(0, 8); // Limit to 8 digits
                  
                      // Prevent only "0" as input
                      if (numericValue === "0") {
                        numericValue = "";
                      }
                  
                      e.target.value = numericValue;
                    }}
                    style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: '#f5f5f5' }}
                  />
                </div>
                </div>
                {/* Bottom */}
                <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ flex: 1 ,gap: '20px',}}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                    Percentage Approval <span style={{ color: 'red' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2px',}}>
                    {/* <Dropdown
                      name="ApprovePercentage"
                      selectedKey={approvePercentage ?? selectedRow?.ApprovePercentage ?? null}
                      placeholder="Select Percentage Approval"
                      options={percentageOptions}
                      onChange={(e, option) => {
                        setApprovePercentage(option.key); // store the selected key in state
                      }}
                      styles={{
                        root: { width: 220 },
                        dropdown: { width: 220 },
                        title: { width: '100%' }
                      }}
                    /> */}
                    <Dropdown
                      name="ApprovePercentage"
                      selectedKey={approvePercentage}
                      placeholder="Select Percentage Approval"
                      options={percentageOptions}
                      onChange={(e, option) => {
                        setApprovePercentage(option.key);
                      }}
                      styles={{
                        root: { width: 220 },
                        dropdown: { width: 220 },
                        title: { width: '100%' }
                      }}
                    />
                    
                  </div>
                  </div>
                  </div>
                  <div >
                    
                                     <Text variant="small" className="" style={{ display: 'block', marginTop: 6 , color: '#284cb4', fontSize: '11px',}}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                       <Tooltip title="Note">
                         <EmojiObjectsOutlinedIcon
                           sx={{ fontSize: 22, color: 'orange', cursor: 'pointer' }}
                           onClick={handleToggleNote}
                         />
                       </Tooltip>
                       <strong>Approval gets first priority.</strong>
                     </div>
                     {show && (
                       <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                         <li><strong>Any</strong> - Any one stake holder approves/rejects, stages is approved/rejected</li>
                         <li><strong>One Fourth</strong> - 25% or more stake holders approves stage is approved, more than 75% rejects stage is rejected</li>
                         <li><strong>Half</strong> - 50% stake holders approves stages is approved, and more than 50% rejects stage is rejected</li>
                         <li><strong>Two Third</strong> - 66.66% or more stake holders approves stage is approved, More than 34% stake holders rejects stage is rejected</li>
                         <li><strong>Three Fourth</strong> - 75% or more stake holders approves stage is approved, more than 25% stake holders rejects stage is rejected</li>
                         <li><strong>All</strong> - All Approves approves stage, Stage is approved, any one rejects stage is rejected</li>
                       </ul>
                     )}
                   </Text>
               
              </div>
          
            </form>
          </div>
        }
        historyContent={
          selectedRow ? (
            <InitiativeMaster_History
              auditType="Stage"
              refId={selectedRow?.requestStageID}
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
    </div>
    </>
    )}
    </div>
  );
};
export default InitiativeStage;
