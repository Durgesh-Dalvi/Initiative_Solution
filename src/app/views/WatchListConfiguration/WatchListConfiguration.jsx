import React, { useState, useEffect } from "react";
import WatchListConfiguration from "../../hooks/Watch/WatchListConfiguration";
import InitiativeTable from "./InitiativeTable";
import Pagination from "@mui/material/Pagination"; // Pagination Component from Material-UI
import SearchAdvanceForm from "./SearchAdvanceForm";
import { Tooltip } from "@mui/material";
import SearchIcon from "../../../assets/img/serachlist-icn.svg";
// Added By Madhuri.K On 30-05-2025 
import SearchRedIcon from "../../../assets/img/searchlist-red-icn.svg";
import "./InitiativeTable.css";
// Added by Gauri for Role Access on 24 Apr 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "../../../app/TagNames/tag";

import "../../style_custom.css";

const WatchList = () => {
  const [initiativeData, setInitiativeData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(3);
  const [totalPages, setTotalPages] = useState(0);
  const [searchParams, setSearchParams] = useState({
    natureOfInitiativeId: "",
    businessGroupId: "",
    organizationUnitId: "",
    stageOfApprovalId: "",
    StatusId: "",
    DemandCode: "",
    StageApprover: "",
    initiativeTitle: "",
    CompletedTo: ""
  });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false); // Loading state for API request
  
  // Added By Madhuri.K On 30-05-2025 
  // Helper function to check if any filters are applied
  const hasActiveFilters = () => {
    // Check if searchParams has formValues and if any of them have values
    if (searchParams?.formValues) {
      return Object.values(searchParams.formValues).some(value => 
        value !== "" && value !== null && value !== undefined
      );
    }
    return false;
  };
  
  // Added by Gauri for Role Access on 22 Apr 2025
  const tagId = tagMappings["Watch List Configuration"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const fetchWatchListData = async () => {
    setLoading(true); // Set loading to true before API call
    console.log("searchParams", searchParams?.formValues?.initiativeTitle);
    try {
      const response = await WatchListConfiguration({
        PageNo: currentPage,
        InitiativeTitle: searchParams?.formValues?.initiativeTitle,
        // StatusID: null,
        NatureofInitiativeId: searchParams?.formValues?.natureOfInitiativeId,
        BusinessGroupId: searchParams?.formValues?.businessGroupId,
        OrganizationUnitId: searchParams?.formValues?.organizationUnitId,
        InitiativeCode: searchParams?.formValues?.DemandCode,
        CurrentStageID: searchParams?.formValues?.stageOfApprovalId, 
        StatusID: searchParams?.formValues?.StatusId,
        CurrentStageApprover:searchParams?.formValues?.StageApprover,
      });

      setInitiativeData(response.data.listWatchListConfigurationEntity);
      setTotalPages(Math.ceil(response.data.totalCount / itemsPerPage));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false); // Set loading to false after API response
    }
  };

  const handleShowForm = () => setShowForm(!showForm);
  const handleCloseForm = () => setShowForm(false);

  const handleSearchChange = (formValues) => {
    console.log("searchParams", formValues);
    setSearchParams((prev) => ({
      ...prev,
      formValues
    }));
    setCurrentPage(1); // Reset to first page on search change
  };

  // Handle clear search to reset filters
  const handleClearSearch = () => {
    setSearchParams({
      natureOfInitiativeId: "",
      businessGroupId: "",
      organizationUnitId: "",
      stageOfApprovalId: "",
      StatusId: "",
      DemandCode: "",
      StageApprover: "",
      initiativeTitle: "",
      CompletedTo: ""
    });
    setCurrentPage(1);
  };

  useEffect(() => {
    console.log("fetchWatchListData");
    fetchWatchListData(); // Fetch data when currentPage or searchParams change
  }, [currentPage, searchParams]);

  return (
    <div className="container mt-2">
      {/* Added by Gauri for Role Access on 24 Apr 2025 */}
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2></h2>
            <div className="d-flex align-items-center gap-1">
              <div className="me-3" onClick={handleShowForm}>
                {/* Added By Madhuri.K On 30-05-2025  */}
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
          </div>

          {showForm && (
            <SearchAdvanceForm
              onClose={handleCloseForm}
              searchFilters={searchParams?.formValues || {}} // Pass current form values
              onSearch={handleSearchChange} // Handle search change
              onClearSearch={handleClearSearch} // Pass clear search handler
            />
          )}
          <InitiativeTable
            wareHouseIni={initiativeData}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
          {/* Pagination Controls */}
        </>
      )}
    </div>
  );
};

export default WatchList;