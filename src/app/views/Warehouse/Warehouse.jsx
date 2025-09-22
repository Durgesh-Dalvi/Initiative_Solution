import React, { useState, useEffect } from "react";
import InitiativeTable from "./InitiativeTable";
import InitiativeCharts from "./InitiativeCharts";
import WareHouseIni from "../../hooks/WareHouse/WareHouseIni"; // Ensure that you use the correct hook name
import GetConvertedIniGraphByNOI from "../../hooks/WareHouse/GetConvertedIniGraphByNOI";
import GetConvertedIniGraphByOU from "../../hooks/WareHouse/GetConvertedIniGraphByOU";
import GetConvertedIniGraphByConvertedTo from "../../hooks/WareHouse/GetConvertedIniGraphByConvertedTo";
import { Tooltip, IconButton } from "@mui/material";
import { ViewList, ViewModule } from "@mui/icons-material";
import CardView from "./CardView";
import SearchAdvanceForm from "./SearchAdvanceForm";
import SearchIcon from "../../../assets/img/serachlist-icn.svg";
// Added By Madhuri.K On 30-05-2025 
import SearchRedIcon from "../../../assets/img/searchlist-red-icn.svg";
import EditPage from "../InitiativeManagement/Edit/EditPage";
// Added by Gauri for Role Access on 22 Apr 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "../../../app/TagNames/tag";
// Added By Madhuri.K On 14-Nov-2024
import "../../style_custom.css";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const Warehouse = () => {
  const [isListView, setIsListView] = useState(true);
  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  const [initiativeId, setInitiativeId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const { ConvertedIni2 } = GetConvertedIniGraphByNOI();
  const { ConvertedIni3 } = GetConvertedIniGraphByOU();
  const { ConvertedIni1 } = GetConvertedIniGraphByConvertedTo();
  const [completedIniData, setCompletedIniData] = useState([]);
  const [searchFilters, setSearchFilters] = useState({});
  const [refresh12, setRefresh12] = useState(false);
  const { wareHouseIni } = WareHouseIni(searchFilters, currentPage);
  const [showForm, setShowForm] = useState(false);
   
  // Added by Gauri for Role Access on 22 Apr 2025
  const tagId = tagMappings.Warehouse;
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

// Added By Madhuri.K On 30-05-2025 
      // Helper function to check if any filters are applied
  const hasActiveFilters = () => {
    return Object.values(searchFilters).some(value => value !== "" && value !== null && value !== undefined);
  };

  // const fetchCompletedIniData = async () => {
  //   const accessToken = sessionStorage.getItem("access_token");
  //   const response = await fetch(
  //     `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/WareHouseIni/GetWareHouseCardView?PageNo=${currentPage}`,
  //     {
  //       headers: {
  //         Authorization: `Bearer ${accessToken}`
  //       }
  //     }
  //   );

  //   if (response.ok) {
  //     const data = await response.json();
  //     setCompletedIniData(data?.data?.listWareHouseIni); // Assuming the response is in the required format
  //   } else {
  //     console.error("Error fetching completed initiatives data:", response.statusText);
  //   }
  // };
  const handleShowForm = () => {
    setShowForm(!showForm);
  };
  const handleCloseForm = () => {
    setShowForm(false);
  };
  const handleSearch = async () => {
    const accessToken = sessionStorage.getItem("access_token");
    console.log("formValuessearchFilters", searchFilters);

    // Constructing the query parameters
    const params = [
      searchFilters?.natureOfInitiativeID &&
        `natureOfInitiativeId=${searchFilters?.natureOfInitiativeID}`.trim(),
      searchFilters?.businessGroupId && `businessGroupId=${searchFilters?.businessGroupId}`.trim(),
      searchFilters?.StatusID && `Status=${searchFilters?.StatusID}`.trim(),
      searchFilters?.initiativeCode && `initiativeCode=${searchFilters?.initiativeCode}`.trim(),
      searchFilters?.initiativeTitle && `Title=${searchFilters?.initiativeTitle}`.trim(),
      searchFilters?.ConvertedTo && `ConvertedTo=${searchFilters?.ConvertedTo}`.trim()
    ].filter(Boolean); // Filter out any undefined values

    // Join parameters to create the query string
    const queryString =
      params.length > 0 ? `?${params.join("&")}&PageNo=${currentPage}` : `?PageNo=${currentPage}`;
    console.log("queryString", searchFilters);

    if (!isListView) {
      const url = `/api/WareHouseIni/GetWareHouseCardView${queryString}`;

      try {
        const response = await AxiosInstance1.get(url, {
          // method: "GET",
          // headers: {
          //   Authorization: `Bearer ${accessToken}`
          // }
        });

        if (response.status !== 200) {
          throw new Error("Network response was not ok");
        }

        const data = response?.data;
        setCompletedIniData(data?.data?.listWareHouseIni); // Update state with fetched data
      } catch (error) {
        console.error("Error fetching search results:", error);
      }
    }
  };
  useEffect(() => {
    if (!isListView) {
      handleSearch(); // Fetch data on component mount
    }
  }, [isListView, currentPage, searchFilters]);
  const toggleView = () => {
    setIsListView(!isListView);
    setCurrentPage(1); // Toggle between list and card view
  };

  console.log("ConvertedIni24", ConvertedIni2);
  console.log("ConvertedIni241", ConvertedIni3);
  console.log("ConvertedIni242", ConvertedIni1);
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
            setRefresh12={setRefresh12}
            refresh12={refresh12}
            show={0}
          />
        </>
      ) : (
        <>
          <div className="d-flex justify-content-end align-items-center gap-2 mb-2">
            <div className="me-0" onClick={handleShowForm}>
            {/* Commented By Madhuri.K On 30-05-2025  */}
              {/* <Tooltip title="Search">
                <img src={SearchIcon} alt="" />
              </Tooltip> */}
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
                setCurrentPage(1);
                console.log("Search triggered", searchType, formValues);
                // handleSearch(formValues);
                setSearchFilters(searchType); // Save the search filters if needed
              }}
            />
          )}
          {isListView ? (
            <>
              <InitiativeCharts
                Graph={ConvertedIni3}
                NOIData={ConvertedIni2}
                ByOUData={ConvertedIni1}
              />
              <div className="mb-2"></div>
              <InitiativeTable
                wareHouseIni={wareHouseIni}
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
            </>
          ) : (
            <CardView
              data={completedIniData}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              editMode={editMode}
              setEditMode={setEditMode}
              setInitiativeId={setInitiativeId}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Warehouse;
