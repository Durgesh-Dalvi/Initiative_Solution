import React, { useState, useEffect, useRef } from "react";
import InitiativeCard1 from "./InitiativeCard1";
import { Box, Typography, Button } from "@mui/material";

const InitiativeCardMb = ({
  dashboardData, // Filter-based data from parent
  currentFilter,
  totalPages,
  currentPage,
  setCurrentPage,
  setRefresh,
  refresh,
  startEditing,
  SetinitiativesID,
  stopEditing,
  canEdit,
  handleDisabledClick,
  setImage,
  image,
  canLoadMore,
  loading,
}) => {
  const [allData, setAllData] = useState([]); // All accumulated data
  const [visibleCount, setVisibleCount] = useState(5); // How many cards to show
  const [dataInitialized, setDataInitialized] = useState(false); // Track if data has been loaded
  const scrollPositionRef = useRef(0); // To maintain scroll position
  const lastVisibleItemRef = useRef(null); // Reference to track last visible item
  const [refresh12  , setrefresh12] = useState(null); // Track initiatives ID

  

  // useEffect(() => {
    
  // }, [refresh12]);
  // Handle new data from parent
  useEffect(() => {
    
    // console.log("dashboardData changed:", {
    //   dashboardData: dashboardData?.length,
    //   currentPage,
    //   loading,
    //   refresh,
    // });

    if (dashboardData !== null && dashboardData !== undefined) {
      if (currentPage === 1) {
        // First page - replace all data
        console.log("Setting first page data:", dashboardData);
        setAllData(dashboardData);
        setVisibleCount(Math.min(5, dashboardData.length));
        setDataInitialized(true);
      } else {
        // Additional pages - append new data (avoid duplicates)
        setAllData((prev) => {
          const existingIds = new Set(
            prev.map((item) => item.ideaIdPk || item.id)
          );
          const newItems = dashboardData.filter(
            (item) => !existingIds.has(item.ideaIdPk || item.id)
          );
          
          if (newItems.length > 0) {
            console.log("Adding new items:", newItems.length);
            // Automatically increase visible count to show new items
            setVisibleCount((prevCount) => prevCount + newItems.length);
            return [...prev, ...newItems];
          }
          return prev;
        });

        // Restore scroll position after loading more data
        setTimeout(() => {
          if (scrollPositionRef.current > 0) {
            window.scrollTo(0, scrollPositionRef.current);
          }
        }, 100);
      }
    }
  }, [dashboardData,currentPage,refresh,refresh12]);

  // Reset when filter changes
  useEffect(() => {
    console.log("Filter changed to:", currentFilter);
    setAllData([]);
    setVisibleCount(5);
    setDataInitialized(false);
    // Don't reset currentPage here - let parent handle it
  }, [currentFilter]);

  // Get border color based on current filter
  const getBorderColor = () => {
    switch (currentFilter) {
      case "D":
        return "#f55d30"; // Orange for Draft
      case "T":
        return "#81cf09"; // Green for Inbox
      case "W":
        return "#2b55ce"; // Blue for Watchlist
      default:
        return "#6c757d";
    }
  };

  
  // Function to render the appropriate card component
  const renderCard = (initiative) => {
    const commonProps = {
      key: initiative.ideaIdPk || initiative.id,
      allData,
      setAllData,
      setCurrentPage,
      initiative,
      setRefresh,
      SetinitiativesID,
      refresh,
      startEditing,
      stopEditing,
      canEdit,
      handleDisabledClick,
      setImage,
      image,
      currentFilter
    };
    return <InitiativeCard1 {...commonProps} />;
  };

  const handleMore = (e) => {
    // Prevent default behavior and event propagation
    e.preventDefault();
    e.stopPropagation();
    // Save current scroll position before loading more
    scrollPositionRef.current =
      window.pageYOffset || document.documentElement.scrollTop;

    // Case 1: We have more data locally to show
    if (visibleCount < allData.length) {
      const newVisibleCount = Math.min(visibleCount + 5, allData.length);
      setVisibleCount(newVisibleCount);
      
      // Scroll to the first new item after state update
      setTimeout(() => {
        const newItemIndex = visibleCount; // Index of first new item
        const newItemElement = document.querySelector(
          `[data-item-index="${newItemIndex}"]`
        );
        if (newItemElement) {
          newItemElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest",
          });
        }
      }, 100);
    }
    // Case 2: We need to load more data from server
    else if (canLoadMore && currentPage < totalPages) {
      console.log("Loading more from server - going to page:", currentPage + 1);
      setCurrentPage(currentPage + 1);
    }
    // Case 3: No more data available
    else {
      console.log("No more data available to load");
    }
  };

  // useEffect(() => {}, [visibleCount]);

  const handleLess = (e) => {
    // Prevent default behavior and event propagation
    e.preventDefault();
    e.stopPropagation();
    // Calculate new visible count (decrease by 5, but not less than 5)
    const newVisibleCount = Math.max(5, visibleCount - 5);
    setVisibleCount(newVisibleCount);
    
    // Scroll to the last visible item after state update
    setTimeout(() => {
      const lastVisibleIndex = newVisibleCount - 1;
      const lastItemElement = document.querySelector(
        `[data-item-index="${lastVisibleIndex}"]`
      );
      if (lastItemElement) {
        lastItemElement.scrollIntoView({
          behavior: "smooth",
          block: "end",
          inline: "nearest",
        });
      } else {
        // Fallback: scroll to top if element not found
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      }
    }, 100);
  };

  // Show loading for any page load
  if (loading) {
    return (
      <Box sx={{ padding: 0 }}>
        <Box
          sx={{
            padding: 3,
            textAlign: "center",
            backgroundColor: "#f8f9fa",
            borderRadius: 1,
            border: `2px solid ${getBorderColor()}`,
            borderLeftWidth: "5px",
            marginBottom: 2,
          }}
        >
          <Typography variant="body1" color="text.secondary">
            {currentPage === 1
              ? "Loading initiatives..."
              : "Loading more items..."}
          </Typography>
        </Box>
      </Box>
    );
  }

  // Show "no items" message only when we have received data and it's empty
  if (dataInitialized && allData?.length === 0) {
    return (
      <Box sx={{ padding: 0 }}>
        <Box
          sx={{
            padding: 3,
            textAlign: "center",
            backgroundColor: "#f8f9fa",
            borderRadius: 1,
            border: `2px solid ${getBorderColor()}`,
            borderLeftWidth: "5px",
            marginBottom: 2,
          }}
        >
          <Typography variant="body1" color="text.secondary">
            There are no items to show in this view.
          </Typography>
        </Box>
      </Box>
    );
  }

  // If we haven't initialized data yet, don't show anything
  if (!dataInitialized) {
    return null;
  }

  // Get items to display
  const itemsToShow = allData.slice(0, visibleCount);

  // Determine button visibility with better logic
  const hasMoreLocalData = visibleCount < allData.length;
  const canLoadMoreFromServer = canLoadMore && currentPage < totalPages;
  const canShowMore = hasMoreLocalData || canLoadMoreFromServer;
  const canShowLess = visibleCount > 5;

  return (
    <Box sx={{ padding: 0 }}>
      {/* Individual Cards */}
      {itemsToShow.map((initiative, index) => (
        <Box
          key={initiative.ideaIdPk || initiative.id || index}
          data-item-index={index} // Add data attribute for scrolling reference
          sx={{
            marginBottom: 2,
            borderRadius: 1,
            overflow: "hidden",
            "& .MuiCard-root": {
              borderLeft: `4px solid ${getBorderColor()}`,
            },
          }}
        >
          {React.cloneElement(renderCard(initiative), {
            borderColor: getBorderColor(),
          })}
        </Box>
      ))}

      {/* More & Less Controls */}
      {(canShowMore || canShowLess) && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-start",
            alignItems: "center",
            gap: 1,
            marginBottom: 2,
          }}
        >
          {/* More Button */}
          {canShowMore && (
            <Button
              onClick={handleMore}
              disabled={loading && currentPage > 1}
              size="small"
              variant="text"
              sx={{
                color: "#81cf09",
                fontWeight: "bold",
                fontSize: "0.8rem",
                padding: "4px 8px",
                minWidth: "auto",
                textDecoration: "none",
                "&:hover": {
                  backgroundColor: "rgba(129, 207, 9, 0.1)",
                  textDecoration: "none",
                },
                "&:focus": {
                  outline: "none",
                },
                "&:active": {
                  transform: "scale(0.95)",
                },
                "&:disabled": {
                  color: "rgba(129, 207, 9, 0.5)",
                },
              }}
            >
              More
              {/* {loading && currentPage > 1 ? "Loading..." : 
               hasMoreLocalData ? `More (${Math.min(5, allData.length - visibleCount)} more)` : "More"} */}
            </Button>
          )}

          {/* Less Button */}
          {canShowLess && (
            <Button
              onClick={handleLess}
              disabled={loading}
              size="small"
              variant="text"
              sx={{
                color: "#f55d30",
                fontWeight: "bold",
                fontSize: "0.8rem",
                padding: "4px 8px",
                minWidth: "auto",
                textDecoration: "none",
                "&:hover": {
                  backgroundColor: "rgba(245, 93, 48, 0.1)",
                  textDecoration: "none",
                },
                "&:focus": {
                  outline: "none",
                },
                "&:active": {
                  transform: "scale(0.95)",
                },
                "&:disabled": {
                  color: "rgba(245, 93, 48, 0.5)",
                },
              }}
            >
              Less
            </Button>
          )}
        </Box>
      )}

      {/* Display count information */}
      {/* {itemsToShow.length > 0 && (
        <Box sx={{ marginTop: 1, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Showing {itemsToShow.length} of {allData.length} loaded items
            {canLoadMoreFromServer && ` (More available)`}
            {totalPages > 1 && ` • Page ${currentPage} of ${totalPages}`}
          </Typography>
        </Box>
      )} */}
    </Box>
  );
};

export default InitiativeCardMb;