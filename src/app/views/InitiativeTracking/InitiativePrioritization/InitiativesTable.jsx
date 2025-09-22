import React, {
  useImperativeHandle,
  forwardRef,
  useRef,
  useState,
  useEffect,
} from "react";
import Table from "react-bootstrap/Table";
import DetailsDrawer from "./DetailsDrawer";
import RatingsDrawer from "./RatingsDrawer";
import {
  Box,
  IconButton,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem as MuiMenuItem,
} from "@mui/material";
import TableSkeleton from "../InitiativeProgress/TableSkeleton";
import { Menu, MenuItem } from "@mui/material";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import "./Prioritization.css";
import DelinkProgramModal from "./DelinkProgramModal";
import WithdrawModal from "./WithdrawModal";
import SnoozeModal from "./SnoozeModal";
import { getTheme, mergeStyles } from "@fluentui/react";

const InitiativesTable = forwardRef(
  (
    {
      activeTab,
      userdata,
      onSelectionChange,
      onSeedChange,
      pageStates,
      setPageStates,
      seedValues,
      fetchData,
      setSeedValues,
      checkedItems,
      data,
      currentPage,
      loading,
      totalPages,
      setLoading,
      pagination, 
    },
    ref
  ) => {
    const [moreOptions, setMoreOptions] = useState(null);
    const [selectedMenuRowData, setSelectedMenuRowData] = useState(null);
    const [selectedInitiativeID, setSelectedInitiativeID] = useState(null);
    const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
    const [ratingsDrawerOpen, setRatingsDrawerOpen] = useState(false);
    const [selectedRowData, setSelectedRowData] = useState(null);
    const [delinkProgramModalOpen, setDelinkProgramModalOpen] = useState(false);
    const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
    const [snoozeModalOpen, setSnoozeModalOpen] = useState(false);

    const tableRef = useRef(null);

    useImperativeHandle(ref, () => ({
      reloadData: fetchData,
    }));

    // Clear all states when tab changes and reset to page 1
    useEffect(() => {
      // Clear modal and drawer states
      setMoreOptions(null);
      setSelectedMenuRowData(null);
      setSelectedInitiativeID(null);
      setDetailsDrawerOpen(false);
      setRatingsDrawerOpen(false);
      setSelectedRowData(null);
      setDelinkProgramModalOpen(false);
      setWithdrawModalOpen(false);
      setSnoozeModalOpen(false);

      setPageStates((prev) => ({
        ...prev,
        [activeTab]: 1,
      }));
    }, [activeTab, setPageStates]);

    // Function to handle pagination with API call
    const handlePageChange = async (newPage) => {
      if (newPage < 1) return;

      // Update page state
      setPageStates((prev) => ({
        ...prev,
        [activeTab]: newPage,
      }));

      // Call fetchData with the new page - this should trigger API call with page parameter
      if (typeof fetchData === "function") {
        await fetchData(newPage);
      }
    };

    const renderTable = () => {
      if (loading) {
        return (
          <div className="d-flex justify-content-center mt-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        );
      }

      if (!data || data.length === 0) {
        return (
          <Table
            bordered
            striped
            hover
            responsive
            className="initiatives-table mt-3"
            style={{ tableLayout: "fixed" }}
          >
            <thead
              style={{
                position: "sticky",
                top: 0,
                zIndex: 10,
                backgroundColor: "white",
              }}
            >
              <tr>
                <th rowSpan="2" style={{ width: "60px" }}>
                  Select
                </th>
                <th rowSpan="2" style={{ width: "80px" }}>
                  Seed
                </th>
                <th rowSpan="2" style={{ width: "200px" }}>
                  Initiative Title
                </th>
                <th style={{ width: "80px" }}>Risk</th>
                <th
                  colSpan="2"
                  className="text-center"
                  style={{ width: "160px" }}
                >
                  Cost
                </th>
                <th style={{ width: "100px" }}>Benefit Rating</th>
                <th
                  colSpan="2"
                  className="text-center"
                  style={{ width: "200px" }}
                >
                  Schedule
                </th>
                <th style={{ width: "80px" }}>Resource</th>
                <th rowSpan="2" style={{ width: "80px" }}>
                  Priority
                </th>
                <th rowSpan="2" style={{ width: "100px" }}>
                  Set Rating
                </th>
              </tr>
              <tr>
                <th>Risk</th>
                <th>Cost</th>
                <th>ROI</th>
                <th>Benefit</th>
                <th>From Date</th>
                <th>To Date</th>
                <th>FTE</th>
              </tr>
            </thead>
            <tbody>
              <tr></tr>
              <tr>
                <td
                  colSpan="12"
                  style={{ textAlign: "center"}}
                >
                  There are no initiative to available in this view.
                </td>
              </tr>
            </tbody>
          </Table>
        );
      }

      return data.map((group, groupIndex) => {
        // Get nature of demand from the first entity
        const natureOfDemand = group.natureOfDemand;

        // Get children from initiativePrioritizationDtl
        const children = group.initiativePrioritizationDtl || [];
        const totals = calculateTotals(children);

        // Get pagination info from paginationEntity - use the first pagination entity
        const paginationInfo = group.paginationEntity?.[0] || {};
        const {
          currentPage: apiCurrentPage = 1,
          totalPages: apiTotalPages = 1,
          totalRecords = 0,
          pageSize = 5,
          hasNext = false,
          hasPrevious = false,
        } = paginationInfo;

        // Use the current page from pageStates or fallback to API data
        const displayCurrentPage = pageStates[activeTab] || apiCurrentPage || 1;
        const displayTotalPages = apiTotalPages;

        // The children array should already be paginated from the server
        const displayChildren = children;

        console.log("Pagination Debug:", {
          natureOfDemand,
          totalRecords,
          displayCurrentPage,
          displayTotalPages,
          hasNext,
          hasPrevious,
          childrenCount: children.length,
          activeTab,
          pageStates,
        });

        return (
          <Box key={`${groupIndex}`}>
            <Table
              bordered
              striped
              hover
              responsive
              className="initiatives-table mt-3"
              style={{ tableLayout: "fixed" }}
              ref={tableRef}
            >
              {/* Fixed Table Header */}
              <thead
                style={{
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                  backgroundColor: "white",
                  boxShadow: "0 2px 2px -1px rgba(0, 0, 0, 0.1)",
                }}
              >
                <tr>
                  <th rowSpan="2" style={{ width: "60px" }}>
                    Select
                  </th>
                  <th rowSpan="2" style={{ width: "80px" }}>
                    Seed
                  </th>
                  <th rowSpan="2" style={{ width: "200px" }}>
                    Initiative Title
                  </th>
                  <th style={{ width: "80px" }}>Risk</th>
                  <th
                    colSpan="2"
                    className="text-center"
                    style={{ width: "160px" }}
                  >
                    Cost
                  </th>
                  <th style={{ width: "100px" }}>Benefit Rating</th>
                  <th
                    colSpan="2"
                    className="text-center"
                    style={{ width: "200px" }}
                  >
                    Schedule
                  </th>
                  <th style={{ width: "80px" }}>Resource</th>
                  <th rowSpan="2" style={{ width: "80px" }}>
                    Priority
                  </th>
                  <th rowSpan="2" style={{ width: "100px" }}>
                    Set Rating
                  </th>
                </tr>
                <tr>
                  <th>Risk</th>
                  <th>Cost</th>
                  <th>ROI</th>
                  <th>Benefit</th>
                  <th>From Date</th>
                  <th>To Date</th>
                  <th>FTE</th>
                </tr>
              </thead>
              <tbody>
                {/* Fixed Row 1: Nature of Demand */}
                <tr className="category-header">
                  <td
                    colSpan="12"
                    style={{
                      fontWeight: "bold",
                      backgroundColor: "#f8f9fa",
                      borderTop: "2px solid #dee2e6",
                    }}
                  >
                    {natureOfDemand}
                  </td>
                </tr>

                {/* Dynamic Rows: Initiative Details */}
                {displayChildren.length === 0 ? (
                  <tr>
                    <td
                      colSpan="12"
                      style={{
                        textAlign: "center",
                        padding: "40px",
                        color: "#6c757d",
                        fontStyle: "italic",
                      }}
                    >
                      There are no items to show in this view.
                    </td>
                  </tr>
                ) : (
                  displayChildren.map((entry, entryIndex) => {
                    const key = `${groupIndex}-${entryIndex}-${displayCurrentPage}`;

                    return (
                      <tr
                        key={key}
                        className={
                          entryIndex % 2 === 0 ? "data-row" : "data-row striped"
                        }
                      >
                        <td>
                          <input
                            type="checkbox"
                            checked={checkedItems[key] || false}
                            onChange={() => {
                              const updatedEntry = {
                                ...entry,
                                seedNumber:
                                  seedValues[key]?.seedNumber ||
                                  entry.seedNumber ||
                                  0,
                              };
                              onSelectionChange(key, updatedEntry);
                            }}
                          />
                        </td>
                        <td style={{ width: "80px" }}>
                          <input
                            type="number"
                            value={
                              seedValues[key]?.seedNumber ||
                              entry.seedNumber ||
                              ""
                            }
                            onChange={(e) => {
                              const value = e.target.value;
                              if (/^\d*$/.test(value)) {
                                onSeedChange(key, value, entry);
                              }
                            }}
                            min="0"
                            style={{ width: "70%", fontSize: "10px" }}
                          />
                          <span className="text-danger">*</span>
                        </td>
                        <td
                          style={{
                            width: "200px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          <span
                            onClick={(event) => handleMenuOpen(event, entry)}
                            className="idea-title"
                            style={{ cursor: "pointer" }}
                          >
                            {entry.title}
                          </span>
                        </td>
                        <td style={{ width: "80px" }}>
                          <div
                            onClick={() => handleClick("Risk", entry)}
                            className="idea-title d-flex justify-content-between"
                            style={{ cursor: "pointer" }}
                          >
                            <span>{entry.riskcount}</span>
                            <div className="vr"></div>
                            {entry.riskRating === "gray" ? (
                              <span></span>
                            ) : (
                              <span
                                className="circle"
                                style={{
                                  backgroundColor: getIndicatorColor(
                                    entry.riskRating
                                  ),
                                }}
                              ></span>
                            )}
                          </div>
                        </td>
                        <td style={{ width: "80px" }}>
                          {entry.cost?.toFixed(2) || "0.00"}
                        </td>
                        <td style={{ width: "80px" }}>
                          <div className="d-flex justify-content-between">
                            <span>{entry.roi?.toFixed(2) || "0.00"}</span>
                            <div className="vr"></div>
                            {entry.costRating === "gray" ? (
                              <span></span>
                            ) : (
                              <span
                                className="circle"
                                style={{
                                  backgroundColor: getIndicatorColor(
                                    entry.costRating
                                  ),
                                }}
                              ></span>
                            )}
                          </div>
                        </td>
                        <td style={{ width: "100px" }}>
                          <div
                            onClick={() => handleClick("Benefit", entry)}
                            className="idea-title d-flex justify-content-between"
                            style={{ cursor: "pointer" }}
                          >
                            <span>{entry.benefit || "0"}</span>
                            <div className="vr"></div>
                            {entry.benefitRating === "gray" ? (
                              <span></span>
                            ) : (
                              <span
                                className="circle"
                                style={{
                                  backgroundColor: getIndicatorColor(
                                    entry.benefitRating
                                  ),
                                }}
                              ></span>
                            )}
                          </div>
                        </td>
                        <td style={{ width: "100px" }}>
                          {entry.schedulefrom
                            ? new Date(entry.schedulefrom).toLocaleDateString(
                                "en-GB"
                              )
                            : "NA"}
                        </td>
                        <td style={{ width: "100px" }}>
                          <div className="d-flex justify-content-between">
                            <span>
                              {entry.scheduleTo
                                ? new Date(entry.scheduleTo).toLocaleDateString(
                                    "en-GB"
                                  )
                                : "NA"}
                            </span>
                            <div className="vr"></div>
                            {entry.scheduleRating === "gray" ? (
                              <span></span>
                            ) : (
                              <span
                                className="circle"
                                style={{
                                  backgroundColor: getIndicatorColor(
                                    entry.scheduleRating
                                  ),
                                }}
                              ></span>
                            )}
                          </div>
                        </td>
                        <td style={{ width: "80px" }}>
                          <div
                            onClick={() => handleClick("FTE", entry)}
                            className="idea-title d-flex justify-content-between"
                            style={{ cursor: "pointer" }}
                          >
                            <span>{entry.resourceFTE || "0"}</span>
                            <div className="vr"></div>
                            {entry.resourceRating === "gray" ? (
                              <span></span>
                            ) : (
                              <span
                                className="circle"
                                style={{
                                  backgroundColor: getIndicatorColor(
                                    entry.resourceRating
                                  ),
                                }}
                              ></span>
                            )}
                          </div>
                        </td>
                        <td style={{ width: "80px" }}>
                          {entry.priority || "0"}
                        </td>
                        <td
                          onClick={() => handleRatingClick(entry)}
                          style={{ width: "100px", cursor: "pointer" }}
                        >
                          <span className="button-link">Set Rating</span>
                        </td>
                      </tr>
                    );
                  })
                )}

                {/* Totals row - always show if there are children */}
                {children.length > 0 && (
                  <tr className="category-footer">
                    <td colSpan="3" style={{ fontWeight: "bold" }}>
                      Total for '{natureOfDemand}'
                    </td>
                    <td></td>
                    <td style={{ fontWeight: "bold" }}>{totals.totalCost}</td>
                    <td style={{ fontWeight: "bold" }}>{totals.totalROI}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td className="text-start" style={{ fontWeight: "bold" }}>
                      {totals.totalFTE}
                    </td>
                    <td></td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Box>
        );
      });
    };

    const calculateTotals = (entries) => {
      const totalCost = entries
        .reduce((acc, entry) => acc + (entry.cost || 0), 0)
        .toFixed(2);
      const totalROI = entries
        .reduce((acc, entry) => acc + (entry.roi || 0), 0)
        .toFixed(2);
      const totalFTE = entries.reduce(
        (acc, entry) => acc + (entry.resourceFTE || 0),
        0
      );
      return { totalCost, totalROI, totalFTE };
    };

    const getIndicatorColor = (value) => {
      if (value === "green") return "#81cf09";
      if (value === "yellow") return "#F5C330";
      if (value === "red") return "#f55c30";
      return "transparent";
    };

    const handleClick = (type, entry) => {
      setDetailsDrawerOpen(true);
      setSelectedRowData({ type, entry });
    };

    const handleRatingClick = (entry) => {
      setRatingsDrawerOpen(true);
      setSelectedRowData(entry);
    };

    const closeModal = () => {
      setDetailsDrawerOpen(false);
      setRatingsDrawerOpen(false);
    };

    const handleMenuOpen = (event, entry) => {
      setMoreOptions(event.currentTarget);
      setSelectedMenuRowData(entry);
    };

    const handleMenuClose = () => {
      setMoreOptions(null);
      setSelectedMenuRowData(null);
    };

    const handleMenuClick = (menuOption) => {
      const ideaID = selectedMenuRowData?.ideaID || selectedMenuRowData?.id;
      console.log(`Selected: ${menuOption} for ideaID: ${ideaID}`);

      switch (menuOption) {
        case "Details":
          // Handle details action with ideaID
          break;
        case "Withdraw":
          setSelectedInitiativeID(ideaID);
          setWithdrawModalOpen(true);
          break;
        case "Snooze":
          setSelectedInitiativeID(ideaID);
          setSnoozeModalOpen(true);
          break;
        case "Delink":
          setSelectedInitiativeID(ideaID);
          setDelinkProgramModalOpen(true);
          break;
        default:
          break;
      }

      handleMenuClose();
    };

    const handleUpdate = () => {
      fetchData();
      setRatingsDrawerOpen(false);
    };

    // Get overall pagination info for main pagination controls
    const getOverallPaginationInfo = () => {
      if (!data || data.length === 0) {
        return {
          currentPage: 1,
          totalPages: 1,
          hasNext: false,
          hasPrevious: false,
          totalRecords: 0,
        };
      }

      // Use the first group's pagination info for overall controls
      const firstGroup = data[0];
      const paginationInfo = firstGroup.paginationEntity?.[0] || {};

      return {
        currentPage: pageStates[activeTab] || paginationInfo.currentPage || 1,
        totalPages: paginationInfo.totalPages || 1,
        hasNext: paginationInfo.hasNext || false,
        hasPrevious: paginationInfo.hasPrevious || false,
        totalRecords: paginationInfo.totalRecords || 0,
      };
    };

    // const overallPagination = getOverallPaginationInfo();

    return (
      <>
        {/* Context Menu */}
        <Menu
          anchorEl={moreOptions}
          open={Boolean(moreOptions)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleMenuClick("Details")}>
            Show Details
          </MenuItem>
          <MenuItem onClick={() => handleMenuClick("Withdraw")}>
            Withdraw
          </MenuItem>
          <MenuItem onClick={() => handleMenuClick("Snooze")}>Snooze</MenuItem>
          <MenuItem onClick={() => handleMenuClick("Delink")}>
            Delink Program
          </MenuItem>
        </Menu>

        {/* Drawers */}
        {detailsDrawerOpen && selectedRowData && (
          <DetailsDrawer
            isOpen={detailsDrawerOpen}
            onClose={closeModal}
            data={selectedRowData}
          />
        )}
        {ratingsDrawerOpen && selectedRowData && (
          <RatingsDrawer
            isOpen={ratingsDrawerOpen}
            onClose={closeModal}
            onUpdate={handleUpdate}
            data={selectedRowData}
            employeeName={userdata}
          />
        )}

        {/* Main Table Content */}
        <div className="mt-3">{renderTable()}</div>

        {/* Modals */}
        <DelinkProgramModal
          open={delinkProgramModalOpen}
          onClose={() => {
            setDelinkProgramModalOpen(false);
            setSelectedInitiativeID(null);
          }}
          initiativesID={selectedInitiativeID}
        />

        <WithdrawModal
          open={withdrawModalOpen}
          onClose={() => {
            setWithdrawModalOpen(false);
            setSelectedInitiativeID(null);
          }}
          initiativesID={selectedInitiativeID}
          employeeID={userdata?.employeeId}
          onSuccess={() => {
            fetchData();
          }}
        />
        <SnoozeModal
          open={snoozeModalOpen}
          onClose={() => {
            setSnoozeModalOpen(false);
            setSelectedInitiativeID(null);
          }}
          initiativesID={selectedInitiativeID}
          employeeID={userdata?.employeeId}
          onSuccess={() => {
            fetchData();
          }}
        />
      </>
    );
  }
);

export default InitiativesTable;
