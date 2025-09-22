import React, { useState, useEffect } from "react";
import InitiativeList from "../InitiativeList";
import "./InitiativeManagementMb.css";
import {
  Container,
  Box,
  Tooltip,
  Pagination,
  IconButton,
  Modal,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
  Menu,
  MenuItem,
} from "@mui/material";
import SearchIcon from "../../../../assets/img/search-icn.svg";
import SearchList from "../../../utils/SearchList";
import Initiative from "../../../hooks/Initiative";
import { WhizLoading } from "app/components";
import InitiativeTypeSelectionDrawer from "../InitiativeTypeSelectionDrawer";

import SearchIcon1 from "../../../../assets/img/search-icn.svg";
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "../../../../app/TagNames/tag";
import { useTranslation } from "react-i18next";
import fetchFilters from "../../../hooks/SearchFilters/filters";
import SearchListMb from "./SearchListMb";
import { Link } from "react-router-dom";
import InitiativeCardMb from "./InitiativeCardMb";
import ViewPageMb from "./ViewPageMb";

const InitiativeManagementMb = () => {
  // State management
  const [currentPage, setCurrentPage] = useState(1);
  const [currentFilter, setCurrentFilter] = useState("T");
  const [filters, setFilters] = useState({}); // Changed from null to empty object
  const [searchFilters, setSearchFilters] = useState(null);
  const [reset, setRest] = useState(true);
  const [ideaID, setIdeaID] = useState(null);
  const [refresh, setRefresh] = useState(false);

  // Dashboard data and UI states
  const [dashboardData, setDashboardData] = useState(null);
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [canLoadMore, setCanLoadMore] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [isDataFetched, setIsDataFetched] = useState(false);

  // Form and editing states
  const [openModal, setOpenModal] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isAdd, setIsAdd] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [initiativesID, SetinitiativesID] = useState(false);
  const [isListView, setIsListView] = useState(false);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [image, setImage] = useState(null);

  // ADD: Store the page number before editing
  const [pageBeforeEdit, setPageBeforeEdit] = useState(1);

  // Permissions and translations
  const tagId = tagMappings["Initiative Management"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission =
    getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  const { t } = useTranslation();

  // Load search filters first (before main data fetching)
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const data = await fetchFilters();
        console.log("Search filters loaded:", data);
        setSearchFilters(data);
      } catch (error) {
        console.error("Failed to fetch filters:", error);
      }
    };

    loadFilters();
  }, []);

  // FIXED: Main data fetching effect - Improved to handle back navigation better
  useEffect(() => {
    // Don't fetch if we don't have permissions
    if (!hasAnyPermission) {
      setInitialLoad(false);
      setLoading(false);
      return;
    }

    const fetchInitiativeData = async () => {
      
      console.log("Fetching data for:", {
        currentPage,
        currentFilter,
        filters,
        isDataFetched,
        isEditing
      });

      // REMOVED: Don't prevent fetching when isEditing is false
      // This was causing the issue when coming back from edit mode

      // Show loading for first page or when no data exists
      if (currentPage === 1 || !isDataFetched) {
        setLoading(true);
      }
      setError(null);

      try {
        // Always pass filters, even if empty object
        const data = await Initiative(currentPage, currentFilter, filters || {});
        console.log("Fetched data:", data);

        // Ensure we always have an array, even if empty
        const initiativeList = data?.initiativeList || [];
        const countData = data?.initiativeListCount?.[0] || null;


        // Set the data
        setDashboardData(null);
        setDashboardData(initiativeList);
        setCount(countData);
        setIsDataFetched(true); // Mark that we've fetched data at least once

        // Update canLoadMore
        setCanLoadMore(initiativeList.length === 5);

        // Calculate total pages based on count data
        if (countData) {
          const totalCount =
            currentFilter === "T"
              ? countData.toDolIstCount
              : currentFilter === "W"
              ? countData.watchlistCount
              : countData.draftCount;
          const calculatedPages = Math.ceil(totalCount / 5);
          setTotalPages(calculatedPages > 0 ? calculatedPages : 1);
          console.log(
            "Total count:",
            totalCount,
            "Total pages:",
            calculatedPages
          );
        } else {
          setTotalPages(1);
        }

        setInitialLoad(false);
      } catch (error) {
        console.error("Error fetching initiatives:", error);
        setError(error.message);
        setDashboardData([]); // Set to empty array on error
        setInitialLoad(false);
        setIsDataFetched(true);
      } finally {
        setLoading(false);
      }
    };

    // FIXED: Always fetch data when not in editing mode, regardless of other conditions
    if (true) {
      // const timer = setTimeout(() => {
        
        if(!isEditing){
          fetchInitiativeData();

        }
        
      // }, 100);
      

      // return () => clearTimeout(timer);
    }
  }, [currentPage, currentFilter, filters, refresh, hasAnyPermission, isEditing]);

  // Reset page when filter changes - Improved logic
  useEffect(() => {
    console.log("Filter changed, resetting to page 1");
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
    // Reset data state to trigger proper loading
    setDashboardData(null);
    setIsDataFetched(false);
  }, [currentFilter]);

  // Reset page when search filters change
  useEffect(() => {
    console.log("Search filters changed, resetting to page 1");
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
    setDashboardData(null);
    setIsDataFetched(false);
  }, [filters]);

  // Reset editing state
  useEffect(() => {
    setRest(!reset);
  }, [isEditing]);

  // REMOVED: This effect was causing issues
  // The automatic refresh when coming back from edit mode is now handled differently

  // Event handlers
  const startEditing = () => {
    // ADDED: Store current page before editing
    setPageBeforeEdit(currentPage);
    setIsEditing(true);
  };

  const stopEditing = () => {
    setIsEditing(false);
    // ADDED: Clear data to force refetch
    setDashboardData(null);
    setIsDataFetched(false);
    // Force immediate data refresh
    setTimeout(() => {
      setRefresh(prev => !prev);
    }, 50);
  };

  // ADDED: New function to handle back from detail view
  const handleBackFromDetail = () => {
    console.log("Handling back from detail view");
    
    // Reset editing state
    setIsEditing(false);
    
    // Clear current data to force refetch
    setDashboardData(null);
    setIsDataFetched(false);
    
    // OPTION 1: Always go back to page 1 (uncomment this if you want this behavior)
    setCurrentPage(1);
    
    // OPTION 2: Stay on current page (default behavior)
    // The current page will remain the same
    
    // Force refresh to fetch data for the current page
    setTimeout(() => {
      setRefresh(prev => !prev);
    }, 50);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleShowForm = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setShowForm(!showForm);
    setTimeout(() => {
      const searchFormElement = document.querySelector(
        ".search-form-container"
      );
      if (searchFormElement) {
        searchFormElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    }, 100);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  const handleDisabledClick = (message) => {
    setModalMessage(message);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const onSearch = (searchFilters) => {
    console.log("Search filters applied:", searchFilters);
    setFilters(searchFilters || {}); // Ensure it's never null
  };

  const handleFilterChange = (filterType, e) => {
    // Prevent default behavior if event is provided
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Only change filter if it's actually different
    if (currentFilter !== filterType) {
      console.log("Changing filter from", currentFilter, "to", filterType);
      setCurrentFilter(filterType);
    }
  };

  // Calculate filter counts
  const calculateFilterCounts = () => {
    if (!count) return { inbox: 0, watchlist: 0, draft: 0 };

    return {
      inbox: count.toDolIstCount || 0,
      watchlist: count.watchlistCount || 0,
      draft: count.draftCount || 0,
    };
  };

  const filterCounts = calculateFilterCounts();

  // Show loading only during initial load and when we have permissions
  if (initialLoad && loading && hasAnyPermission) {
    return <WhizLoading />;
  }

  // Error state - only show if we actually tried to fetch data
  if (error && isDataFetched) {
    return (
      <Container>
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          Error: {error}
        </div>
      </Container>
    );
  }

  return (
    <Container>
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="container-fluid">
            <div className="row align-items-end">
              <div className="col-12 col-sm-5"></div>
            </div>
          </div>

          <InitiativeTypeSelectionDrawer
            open={drawerOpen}
            setDrawerOpen={setDrawerOpen}
            drawerOpen={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            setIsAdd={setIsAdd}
            isAdd={isAdd}
            ideaID={ideaID}
            setIdeaID={setIdeaID}
            setIsEditing={setIsEditing}
            isEditing={isEditing}
          />

          {!isAdd && isEditing ? (
            <ViewPageMb
              initiatives={dashboardData}
              initiativesID={ideaID ? ideaID : initiativesID}
              setIsEditing={setIsEditing}
              image={image}
              setRefresh={setRefresh}
              refresh={refresh}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              onBackToList={handleBackFromDetail} // ADDED: Pass the custom back handler
              show={1}
            />
          ) : !isAdd ? (
            <>
              {/* Filter Tabs */}
              <div className="container-fluid" style={{ paddingLeft: 0 }}>
                <div className="row align-items-end">
                  <div className="col-12">
                    <div id="intFilters" className="init_filters">
                      <ul className="list-unstyled init_filtersList d-flex pt-3 mb-0">
                        <li
                          id="ImFltr-Inbox"
                          data-bs-toggle="tooltip"
                          className={currentFilter === "T" ? "active" : ""}
                          data-bs-original-title="Inbox"
                          onClick={(e) => handleFilterChange("T", e)}
                          style={{ cursor: "pointer" }}
                        >
                          <Link>
                            <span id="FltrCountInbox" className="fltrcount">
                              {filterCounts.inbox}
                            </span>
                            <span className="fltrtitle">Inbox</span>
                          </Link>
                        </li>
                        <li
                          id="ImFltr-Watchlist"
                          data-bs-toggle="tooltip"
                          className={currentFilter === "W" ? "active" : ""}
                          data-bs-original-title="Watchlist"
                          onClick={(e) => handleFilterChange("W", e)}
                          style={{ cursor: "pointer" }}
                        >
                          <Link>
                            <span id="FltrCountWatchlist" className="fltrcount">
                              {filterCounts.watchlist}
                            </span>
                            <span className="fltrtitle">Watchlist</span>
                          </Link>
                        </li>
                        <li
                          id="ImFltr-Draft"
                          data-bs-toggle="tooltip"
                          className={currentFilter === "D" ? "active" : ""}
                          data-bs-original-title="Draft"
                          onClick={(e) => handleFilterChange("D", e)}
                          style={{ cursor: "pointer" }}
                        >
                          <Link>
                            <span
                              id="FltrCountDraft"
                              className="fltrcount"
                              style={{
                                backgroundColor:
                                  currentFilter === "D" ? "#f55d30" : undefined,
                              }}
                            >
                              {filterCounts.draft}
                            </span>
                            <span className="fltrtitle">Draft</span>
                          </Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter Detail Header */}
              <div
                className="filter-detail d-flex align-items-center justify-content-end"
                style={{ marginTop: "1rem" }}
              >
                <div
                  style={{
                    color:
                      currentFilter === "T"
                        ? "#81cf09"
                        : currentFilter === "W"
                        ? "#2b55ce"
                        : currentFilter === "D" && "#f55d30"
                  }}
                >
                  {currentFilter === "T" && <div>Inbox Detail</div>}
                  {currentFilter === "D" && <div>Draft Detail</div>}
                  {currentFilter === "W" && <div>Watchlist Detail</div>}
                </div>
              </div>

              {/* Fixed Search Icon */}
              <div
                className="fixed-search-icon"
                style={{
                  position: "fixed",
                  bottom: "1em",
                  right: "1em",
                  zIndex: 1000,
                  backgroundColor: "#fff",
                  borderRadius: "50%",
                  width: "40px",
                  height: "40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.0)",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  border: "1px solid lightgray",
                }}
                onClick={handleShowForm}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.1)";
                  e.currentTarget.style.boxShadow =
                    "0 6px 16px rgba(0, 0, 0, 0.0)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 0, 0, 0.0)";
                }}
              >
                <Tooltip title="Search">
                  <img
                    src={SearchIcon}
                    alt="Search"
                    style={{
                      width: "20px",
                      height: "20px",
                    }}
                    aria-label="Search List"
                  />
                </Tooltip>
              </div>

              {/* Search Form */}
              {showForm && (
                <div className="search-form-container">
                  <SearchListMb
                    onClose={handleCloseForm}
                    searchFilters={searchFilters}
                    onSearch={onSearch}
                    rest={reset}
                  />
                </div>
              )}
              

              {/* Initiative Cards - Always render, let InitiativeCardMb handle loading states */}
              <InitiativeCardMb
                dashboardData={dashboardData}
                currentFilter={currentFilter}
                totalPages={totalPages}
                setCurrentPage={setCurrentPage}
                currentPage={currentPage}
                setRefresh={setRefresh}
                refresh={refresh}
                SetinitiativesID={SetinitiativesID}
                startEditing={startEditing}
                setIsEditing={setIsEditing}
                stopEditing={stopEditing}
                handleSearchChange={handleSearchChange}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                isListView={isListView}
                canEdit={canEdit}
                handleDisabledClick={handleDisabledClick}
                setImage={setImage}
                image={image}
                initiativesID={ideaID ? ideaID : initiativesID}
                setIdeaID={setIdeaID}
                canLoadMore={canLoadMore}
                setCanLoadMore={setCanLoadMore}
                loading={loading}
                show={1}
              />
            </>
          ) : null}
          <Dialog
            open={modalOpen}
            onClose={handleCloseModal}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
          >
            <DialogTitle id="alert-dialog-title">{"Notice"}</DialogTitle>
            <DialogContent>
              <DialogContentText id="alert-dialog-description">
                {modalMessage}
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseModal} color="primary">
                Close
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Container>
  );
};

export default InitiativeManagementMb;