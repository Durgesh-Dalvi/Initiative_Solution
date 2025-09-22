import React, { useState, useEffect } from "react";
import Conversion_Tbl from "./Conversion_Tbl";
import SearchIcon from "../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../assets/img/searchlist-red-icn.svg";
// Added references by Madhuri.K
import "../../../style_custom.css";
import { Tooltip } from "@mui/material";
import SearchAdvanceForm from "./SearchAdvanceForm";
// import Convert_Project from "./Convert_Project";
import Convert_Milestone_Drawer from "./Convert_Milestone_Drawer";

// Added by Madhuri.K for Role Access on 11-06-2025

import tagMappings from "app/TagNames/tag";
import useGetViewOptions from "app/hooks/useGetViewOptions";

// const ChecklistItem = ({ onClose, searchFilters, onSearch }) => {
  const ChecklistItem = ({ onClose }) => {

  const [filters, setFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]); // State for fetched data
  const [showForm, setShowForm] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ProdrawerOpen, setProdrawerOpen] = useState(false);
//  Accordion state
const [expanded, setExpanded] = useState(true);
const handleToggleAccordion = () => {
  setExpanded((prev) => !prev);
};

const [showConvert_Project, setShowConvert_Project] = useState(false);
const [showConvert_Milestone, setShowConvert_Milestone] = useState(false);
const [ideaID, setIdeaID] = useState(null);
const [isEditing, setIsEditing] = useState(false);
const [isAdd, setIsAdd] = useState(false);

  //   // Added by Madhuri.K for Role Access on 24 Apr 2025
  const tagId = tagMappings["Initiative Conversion"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  // Get user data
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;

    // Helper function to check if any filters are applied
const hasActiveFilters = () => {
  return Object.values(filters).some(value => value !== "" && value !== null && value !== undefined);
};


const handleSearch = (searchValues) => {
  setFilters(searchValues); // Update the filters state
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
    setDrawerOpen(false);
  };
  const handleDrawer_Pro_Close = () => {
    setProdrawerOpen(false);
  }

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
        {/* <Tooltip title="Search">
          <img src={SearchIcon} alt="" onClick={handleShowForm} />
        </Tooltip> */}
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
      </div>
      </div>

      
      {showForm && (
          <SearchAdvanceForm
            onClose={handleCloseForm}
            onSearch={handleSearch} //  Pass your local handler
            hasActiveFilters={hasActiveFilters()}
            initialValues={filters}
          />
      )}
        {showConvert_Milestone ? (
  <Convert_Milestone_Drawer
    open={true}
    onClose={() => setShowConvert_Milestone(false)}
    isEditing={isEditing}
    setIsAdd={setIsAdd}
    isAdd={isAdd}
    canEdit={canEdit}
    canAdd={canAdd} 
    
  />
) : (
<Conversion_Tbl
  ChecklistItem={data}
  currentPage={currentPage}
  setCurrentPage={setCurrentPage}
  onConvertToProject={() => setShowConvert_Project(true)}
  onConvertToMilestone={() => setShowConvert_Milestone(true)}
  filters={filters} // <-- pass filters
  canEdit={canEdit}
  canAdd={canAdd} 
/>

)}
    </div>
        </>
      )}
    </>
  );
};
export default ChecklistItem;
