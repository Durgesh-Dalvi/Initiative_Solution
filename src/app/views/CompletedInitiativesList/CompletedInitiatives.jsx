import React, { useState, useEffect } from "react";
import InitiativeTable from "./InitiativeTable";
import InitiativeCharts from "./InitiativeCharts";
import CardView from "./CardView";
import GetCompletedIniGraphByNOI from "../../hooks/CompletedInitiative/GetCompletedIniGraphByNOI";
import GetCompletedIniGraphByOU from "../../hooks/CompletedInitiative/GetCompletedIniGraphByOU";
import GetCompletedIniGraphByConvertedTo from "../../hooks/CompletedInitiative/GetCompletedIniGraphByConvertedTo";
import CompletedIni from "../../hooks/CompletedInitiative/CompletedIni";
import { Tooltip, IconButton } from "@mui/material";
import { ViewList, ViewModule } from "@mui/icons-material";
import SearchIcon from "../../../assets/img/serachlist-icn.svg";
// Added By Madhuri.K On 30-05-2025 
import SearchRedIcon from "../../../assets/img/searchlist-red-icn.svg";
import SearchAdvanceForm from "./SearchAdvanceForm";
// Added by Madhuri.K
// import fetchFilters from "../../hooks/SearchFilters/filters"; // Assume this is the correct import
// import SearchList from "../../utils/SearchList";
import { Box } from "@mui/material";
import "../../style_custom.css";
// End of Added by Madhuri.K
import EditPage from "../InitiativeManagement/Edit/EditPage";
// Added by Gauri for Role Access on 22 Apr 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "../../../app/TagNames/tag";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

// Added by Gauri to remove filter on page reload on 17 Apr 2025
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  sessionStorage.removeItem("formValues");
}

const CompletedInitiatives = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isListView, setIsListView] = useState(true); // Track view state
  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [initiativeId, setInitiativeId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [graphDisplay, setGraphDisplay] = useState(true);
  const [image, setImage] = useState(null);
  const [searchFilters, setSearchFilters] = useState({});
  // End of Added by Madhuri.K
  const [completedIniData, setCompletedIniData] = useState([]);
  const [refresh12, setRefresh12] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const loginType = userdata?.loginType;

  // Added by Gauri for Role Access on 22 Apr 2025
  const tagId = tagMappings["Completed Initiatives"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Added By Madhuri.K On 30-05-2025 
  // Helper function to check if any filters are applied - MOVED INSIDE COMPONENT
  const hasActiveFilters = () => {
    return Object.values(searchFilters).some(value => value !== "" && value !== null && value !== undefined);
  };

  const handleShowForm = () => {
    setShowForm(!showForm);
  };
  const handleCloseForm = () => {
    setShowForm(false);
  };

  // Added by Gauri to remove filter on page refresh on 17 Apr 2025
  useEffect(() => {
    return () => {
      sessionStorage.removeItem("formValues");
    };
  }, []);

  const handleSearch = async (formValues) => {
    const accessToken = sessionStorage.getItem("access_token");
    console.log("formValues", formValues?.natureOfInitiativeId);

    // Constructing the query parameters
    const params = [
      formValues.natureOfInitiativeId && `natureOfInitiativeId=${formValues.natureOfInitiativeId}`,
      formValues.businessGroupId && `businessGroupId=${formValues.businessGroupId}`,
      formValues.organizationUnitId && `organizationUnitId=${formValues.organizationUnitId}`,
      formValues.initiativeCode && `initiativeCode=${formValues.initiativeCode}`,
      formValues.InitiativeTitle && `InitiativeTitle=${formValues.InitiativeTitle}`,
      formValues.ConvertedTo && `ConvertedTo=${formValues.ConvertedTo}`
    ].filter(Boolean); // Filter out any undefined values

    // Join parameters to create the query string
    const queryString =
      params.length > 0 ? `?${params.join("&")}&PageNo=${currentPage}` : `?PageNo=${currentPage}`;
    if (!isListView) {
      // Construct the full URL
      const url = `/api/CompletedIni/GetCompletedINICardView${queryString}`;

      try {
        const response = await AxiosInstance1.get(url, {
          // method: "GET",
          // headers: {
          //   Authorization: `Bearer ${accessToken}`
          // }
        });

        // if (!response.ok) {
        //   throw new Error("Network response was not ok");
        // }

        const data = response.data;
        setCompletedIniData(data?.data?.listCompletedIni); // Update state with fetched data
      } catch (error) {
        console.error("Error fetching search results:", error);
      }
    }
  };
  
  // Passed UserID and LoginType by Gauri on 27 Mar 2025
  // Fetch completed initiatives data
  const fetchCompletedIniData = async () => {
    console.log("formValues", searchFilters);
    const accessToken = sessionStorage.getItem("access_token");
    const params = [
      searchFilters.natureOfInitiativeId &&
        `natureOfInitiativeId=${searchFilters.natureOfInitiativeId}`.trim(),
      searchFilters.businessGroupId && `businessGroupId=${searchFilters.businessGroupId}`.trim(),
      searchFilters.organizationUnitId &&
        `organizationUnitId=${searchFilters.organizationUnitId}`.trim(),
      searchFilters.initiativeCode && `initiativeCode=${searchFilters.initiativeCode}`.trim(),
      searchFilters.initiativeTitle && `InitiativeTitle=${searchFilters.initiativeTitle}`.trim(),
      searchFilters.ConvertedTo && `ConvertedTo=${searchFilters.ConvertedTo}`.trim(),
      `UserID=${employeeId}`,
      `LoginType=${loginType}`,
    ].filter(Boolean); // Filter out any undefined values

    // Join parameters to create the query string
    const queryString =
      params.length > 0 ? `?${params.join("&")}&PageNo=${currentPage}` : `?PageNo=${currentPage}`;
    console.log("formValues", queryString);
    try {
    const response = await AxiosInstance1.get(
      `/api/CompletedIni/GetCompletedINICardView${queryString}`,
      // {
      //   headers: {
      //     Authorization: `Bearer ${accessToken}`
      //   }
      // }
    );

      const data = response.data;
      setCompletedIniData(data?.data?.listCompletedIni || []); // Assuming the response is in the required format
    } catch (error) {
      console.error("Error fetching completed initiatives data:", error);
    }
  };

  useEffect(() => {
    if (!isListView) {
      fetchCompletedIniData(); // Fetch data on component mount
    }
  }, [isListView, currentPage, searchFilters]);

  const { completedIni } = CompletedIni(searchFilters, currentPage);
  const { CompletedIni2 } = GetCompletedIniGraphByNOI();
  const { CompletedIni3 } = GetCompletedIniGraphByOU();
  const { CompletedIni1 } = GetCompletedIniGraphByConvertedTo();

  const toggleView = () => {
    setIsListView(!isListView); // Toggle between list and card view
    setCurrentPage(1);
  };
  // Added by Madhuri.K to hide graph cards
  const hideGraphOnClick = () => {
    setGraphDisplay(!graphDisplay);
  };
  console.log("initiativeId6", initiativeId);
  return (
    <div className="container mt-3">
      {/* Added by Gauri for Role Access on 24 Apr 2025 */}
      {!hasAnyPermission ? (
        <div className="text-center mt-4 py-2" style={{ backgroundColor: "#F1F1F1" }}>
          You are not authorized to view this page.
        </div>
      ) : editMode ? (
        <>
          <EditPage
            initiativesID={initiativeId}
            setIsEditing={setEditMode}
            image={image}
            setRefresh12={setRefresh12}
            refresh12={refresh12}
            show={0}
          />
        </>
      ) : (
        <>
          <div className="d-flex justify-content-end align-content-center gap-1 mb-2">
            <div className="mt-2 pt-0" onClick={handleShowForm}>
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
            <Tooltip title={!isListView ? "Switch to List view" : "Switch to Card view"}>
              <IconButton onClick={toggleView}>
                {isListView ? <ViewModule /> : <ViewList />}
              </IconButton>
            </Tooltip>
          </div>
          {showForm && (
            <SearchAdvanceForm
              onClose={handleCloseForm}
              searchFilters={searchFilters}
              onSearch={(searchType, formValues) => {
                console.log("Search triggered", searchType, formValues);
                setCurrentPage(1);
                //handleSearch(searchType);

                setSearchFilters(searchType); // Save the search filters if needed
              }}
            />
          )}
          {/* Commented By Madhuri.K comment start here */}
          {/* {isListView && (
            <InitiativeCharts Graph={CompletedIni3} NOIData={CompletedIni2} ByOUData={CompletedIni1} />
          )} */}
          {/* Commented By Madhuri.K comment end here */}
          <Box className="" style={{ marginTop: "5px" }}>
            {/* Modified by Madhuri.K to hide graph cards */}
            {isListView && (
              <InitiativeCharts
                Graph={CompletedIni3}
                NOIData={CompletedIni2}
                ByOUData={CompletedIni1}
              />
             )}
            {/* {showForm && (
            <SearchList
              onClose={handleCloseForm}
              searchFilters={searchFilters}
              onSearch={onSearch}
            />
          )} */}
          </Box>
          {/* End of Modified by Madhuri.K to hide graph cards */}

          {isListView ? (
            <InitiativeTable
              completedIni={completedIni} // Use the fetched completed initiatives data
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              commentDrawerOpen={commentDrawerOpen}
              setCommentDrawerOpen={setCommentDrawerOpen}
              historyDrawerOpen={historyDrawerOpen}
              setHistoryDrawerOpen={setHistoryDrawerOpen}
              editMode={editMode}
              setEditMode={setEditMode}
              initiativeId={initiativeId}
              setInitiativeId={setInitiativeId}
              // Added by Gauri for Role Access on 22 Apr 2025
              canEdit={canEdit}
            />
          ) : (
            // Use the CardView component
            <CardView
              data={completedIniData}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            />
          )}
        </>
      )}
    </div>
  );
};

export default CompletedInitiatives;
