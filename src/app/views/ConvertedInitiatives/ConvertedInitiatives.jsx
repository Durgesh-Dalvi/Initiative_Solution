import React, { useState, useEffect } from "react";
import InitiativeTable from "./InitiativeTable";
import InitiativeCharts from "./InitiativeCharts";
import CardView from "./CardView";
import ConvertedIni from "../../hooks/ConvertedInitiative/ConvertedIni";
import GetConvertedIniGraphByNOI from "../../hooks/ConvertedInitiative/GetConvertedIniGraphByNOI";
import GetConvertedIniGraphByOU from "../../hooks/ConvertedInitiative/GetConvertedIniGraphByOU";
import GetConvertedIniGraphByConvertedTo from "../../hooks/ConvertedInitiative/GetConvertedIniGraphByConvertedTo";
import { Tooltip, IconButton, Box } from "@mui/material";
import { ViewList, ViewModule } from "@mui/icons-material";
import SearchIcon from "../../../assets/img/serachlist-icn.svg";
// Added By Madhuri.K On 30-05-2025 
import SearchRedIcon from "../../../assets/img/searchlist-red-icn.svg";

import SearchAdvanceForm from "./SearchAdvanceForm"; // Make sure to import your SearchAdvanceForm component
import EditPage from "../InitiativeManagement/Edit/EditPage";
// Added by Gauri for Role Access on 22 Apr 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "../../../app/TagNames/tag";
// Added references by Madhuri.K
import "../../style_custom.css";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
// End of Added references by Madhuri.K

// Added by Gauri to remove filter on page reload on 17 Apr 2025
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  sessionStorage.removeItem("formValues");
}

const ConvertedInitiatives = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isListView, setIsListView] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [apiData, setApiData] = useState([]);
  const [searchFilters, setSearchFilters] = useState({});
  const { convertedIni } = ConvertedIni(searchFilters, currentPage);
  const { ConvertedIni2 } = GetConvertedIniGraphByNOI();
  const { ConvertedIni3 } = GetConvertedIniGraphByOU();
  const { ConvertedIni1 } = GetConvertedIniGraphByConvertedTo();
  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [image, setImage] = useState(null);
  const [initiativeId, setInitiativeId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  // State for search filters
  const [refresh123, setRefresh123] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const loginType = userdata?.loginType;

  // Added by Gauri for Role Access on 22 Apr 2025
  const tagId = tagMappings["Converted Initiatives"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Added By Madhuri.K On 30-05-2025 
  // Helper function to check if any filters are applied - MOVED INSIDE COMPONENT
  const hasActiveFilters = () => {
    return Object.values(searchFilters).some(value => value !== "" && value !== null && value !== undefined);
  };

  // Added by Gauri to remove filter on page refresh on 17 Apr 2025
  useEffect(() => {
    return () => {
      sessionStorage.removeItem("formValues");
    };
  }, []);

  const toggleView = () => {
    setIsListView(!isListView);
    setCurrentPage(1);
  };

  const handleShowForm = () => {
    setShowForm(!showForm);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  // Fetch data from API
  useEffect(() => {
    if (!isListView) {
      const fetchData = async () => {
        const accessToken = sessionStorage.getItem("access_token");
        console.log("searchFilters", searchFilters);
        // Constructing the query parameters from searchFilters
        // Passed UserID and LoginType by Gauri on 27 Mar 2025
        const params = [
          searchFilters.natureOfInitiativeId &&
            `natureOfInitiativeId=${searchFilters.natureOfInitiativeId}`,
          searchFilters.businessGroupId &&
            `businessGroupId=${searchFilters.businessGroupId}`,
          searchFilters.organizationUnitId &&
            `organizationUnitId=${searchFilters.organizationUnitId}`,
          searchFilters.initiativeCode &&
            `initiativeCode=${searchFilters.initiativeCode}`,
          searchFilters.initiativeTitle &&
            `InitiativeTitle=${searchFilters.initiativeTitle}`,
          searchFilters.convertedTo &&
            `ConvertedTo=${searchFilters.convertedTo}`,
          `UserID=${employeeId}`,
          `LoginType=${loginType}`,
        ].filter(Boolean); // Filter out any undefined values

        // Join parameters to create the query string
        const queryString =
          params.length > 0
            ? `?${params.join("&")}&PageNo=${currentPage}`
            : `?PageNo=${currentPage}`;
        console.log("searchFiltersqueryString", queryString);
        const url = `/api/ConvertedIni/GetConvertedINICardView${queryString}`;

        try {
          const response = await AxiosInstance1.get(url, {
            // method: "GET",
            // headers: {
            //   Authorization: `Bearer ${accessToken}`,
            // },
          });

          // if (!response.ok) {
          //   throw new Error("Network response was not ok");
          // }

          const data = response.data;
          const datetime = new Date().getTime();

          // Append ?t=<timestamp> to initiativeImage URLs
          data.data.listConvertedIni = data?.data?.listConvertedIni.map(item => {
            const originalUrl = item.initiativeImage || "";
            const cleanUrl = originalUrl.split('?')[0]; // remove any existing query params
            return {
              ...item,
              initiativeImage: `${cleanUrl}?t=${datetime}`
            };
          });

          setApiData(data);
        } catch (error) {
          console.error("Error fetching data:", error);
        }
      };

      fetchData();
    }
  }, [isListView, searchFilters, currentPage,refresh123]); // Depend on isListView and searchFilters

  // Function to handle search
  const handleSearch = async (formValues) => {
    const accessToken = sessionStorage.getItem("access_token");
    console.log("formValues", formValues?.natureOfInitiativeId);

    // Constructing the query parameters
    const params = [
      formValues.natureOfInitiativeId &&
        `natureOfInitiativeId=${formValues.natureOfInitiativeId}`.trim(),
      formValues.businessGroupId &&
        `businessGroupId=${formValues.businessGroupId}`.trim(),
      formValues.organizationUnitId &&
        `organizationUnitId=${formValues.organizationUnitId}`.trim(),
      formValues.initiativeCode &&
        `initiativeCode=${formValues.initiativeCode}`.trim(),
      formValues.InitiativeTitle &&
        `InitiativeTitle=${formValues.InitiativeTitle}`.trim(),
      formValues.ConvertedTo && `ConvertedTo=${formValues.ConvertedTo}`.trim(),
    ].filter(Boolean); // Filter out any undefined values

    // Join parameters to create the query string
    const queryString =
      params.length > 0
        ? `?${params.join("&")}&PageNo=${currentPage}`
        : `?PageNo=${currentPage}`;
    if (!isListView) {
      // Construct the full URL
      const url = `/api/ConvertedIni/GetConvertedINICardView${queryString}`;

      try {
        const response = await AxiosInstance1.get(url, {
          // method: "GET",
          // headers: {
          //   Authorization: `Bearer ${accessToken}`,
          // },
        });

        // if (!response.ok) {
        //   throw new Error("Network response was not ok");
        // }

        const data = response.data;
        setApiData(data); // Update state with fetched data
      } catch (error) {
        console.error("Error fetching search results:", error);
      }
    }
  };

  return (
    <div className="container mt-2">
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
            setRefresh12={setRefresh123}
            refresh12={refresh123}
            show={0}
          />
        </>
      ) : (
        <>
          <div className="d-flex justify-content-end align-items-center gap-2">
            <div className="" onClick={handleShowForm}>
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
            <Tooltip
              title={
                !isListView ? "Switch to List view" : "Switch to Card view"
              }
            >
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
                setSearchFilters(searchType); // Save the search filters if needed
              }}
            />
          )}
          {isListView && (
            <InitiativeCharts
              Graph={ConvertedIni3}
              NOIData={ConvertedIni2}
              ByOUData={ConvertedIni1}
            />
          )}
          <div className="mb-2"></div>
          {isListView ? (
            <InitiativeTable
              convertedIni={convertedIni}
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
            <CardView
              data={apiData}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              editMode={editMode}
              setEditMode={setEditMode}
              initiativeId={initiativeId}
              setInitiativeId={setInitiativeId}

            />
          )}
        </>
      )}
    </div>
  );
};

export default ConvertedInitiatives;