import React, { useState, useEffect, useRef } from "react";
import {
  DetailsList,
  DetailsListLayoutMode,
  // IconButton,
  Stack,
  PrimaryButton,
  DefaultButton,
  Text,
  Dropdown,
  Label,
  DirectionalHint,
  TextField,
} from "@fluentui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import SearchIcon from "assets/img/serachlist-icn.svg";
import SearchRedIcon from "assets/img/searchlist-red-icn.svg";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Eye from "assets/img/eye.svg";
import Eye1 from "assets/img/eye.png";
import { mergeStyleSets } from "@fluentui/react/lib/Styling";
import { Box, Tooltip, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Table } from "react-bootstrap";
import { toast } from "react-toastify";
import ProgressDetailsDrawer from "./ProgressDetailsDrawer";
import TableSkeleton from "./TableSkeleton";
import "./Progress.css";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import tagMappings from "app/TagNames/tag";
import useGetViewOptions from "app/hooks/useGetViewOptions";
import ProgressCharts from "./ProgressCharts";

const classNames = mergeStyleSets({
  formControl: {
    margin: "8px",
    minWidth: "120px",
  },
  table: {
    minWidth: 650,
    marginBottom: "0px !important"
  },
  th1: {
    borderBottom: "1px solid rgba(212, 212, 212, 0.92)"
  }
});

const InitiativeProgressTable = () => {
  const [loading, setLoading] = useState(false);
  const [initiativeProgressList, setInitiativeProgressList] = useState([]);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [showNote, setShowNote] = useState(true);
  const [projectID, setProjectID] = useState(0);
  // const [ideaID, setIdeaID] = useState();
  const [projectOptions, setProjectOptions] = useState([]);
  // const [ideaOptions, setIdeaOptions] = useState([]);
  const [initiativeTitle, setInitiativeTitle] = useState("");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const pageSize = 5;
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const tableRef = useRef(null);
  const [columnWidths, setColumnWidths] = useState([]);

  // New state to track if filters are applied
  const [hasAppliedFilters, setHasAppliedFilters] = useState(false);

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;

  const tagId = tagMappings["Initiative Progress"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission =
    getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Function to check if any filters are applied
  const checkFiltersApplied = (project, title) => {
    return (project && project !== 0) || (title && title.trim() !== "");
  };

  function getColor(color) {
    switch (color.toLowerCase()) {
      case "green":
        return "#81cf09";
      case "yellow":
        return "#F5C330";
      case "red":
        return "#f55c30";
      case "gray":
        return "gray";
      default:
        return "-";
    }
  }

  const ColorCircle = ({ color }) => (
    <span
      className="color-circle"
      style={{
        backgroundColor: getColor(color),
      }}
    />
  );

  // Measure column widths on initial render
  useEffect(() => {
    if (tableRef.current) {
      const widths = Array.from(tableRef.current.querySelectorAll("th")).map(
        (th) => th.offsetWidth || 100
      );
      setColumnWidths(widths);
    }
  }, [loading]);

  const handleDisplayNote = () => {
    setShowNote(!showNote);
  };

  const handleClearSearch = () => {
    setProjectID(0);
    // setIdeaID();
    setCurrentPage(1);
    setInitiativeTitle("");
    setHasAppliedFilters(false); // Reset filter state
    fetchedUsers(0, "", 1);
  };

  const handleClick = (row) => {
    setDetailsDrawerOpen(true);
    setSelectedRowData(row);
  };

  const closeModal = () => {
    setDetailsDrawerOpen(false);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1 && !loading) {
      const prevPage = currentPage - 1;
      setCurrentPage(prevPage);
      fetchedUsers(projectID, initiativeTitle, prevPage);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalRecords / pageSize);
    if (currentPage < totalPages && !loading) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchedUsers(projectID, initiativeTitle, nextPage);
    }
  };

  const fetchedProgressOptions = async (fieldName) => {
    try {
      const response = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=${fieldName}`
      );
      const allItems =
        response.data.data.listInitiativeDetailDropDownEntity || [];
      const projects = allItems
        .filter((item) => item.fieldName === "project_name")
        .map((item) => ({
          key: item.id,
          text: item.name,
        }));
      // Depending on the fieldName, update the respective state
      if (fieldName === "project_name") {
        setProjectOptions(projects || []);
      }
    } catch (error) {
      toast.error("Error fetching dropdown data", error);
    }
  };

  useEffect(() => {
    if (employeeId) {
      fetchedProgressOptions("project_name");
      // fetchedProgressOptions("initiative_title");
    }
  }, [employeeId]);

  const handleProjectChange = (event, option) => {
    if (option) {
      setProjectID(option?.key);
    }
  };

  const handleInitiativeTitleChange = (event, newValue) => {
    setInitiativeTitle(newValue || "");
  };

  const toggleAdvancedSearch = () => {
    const willShow = !showAdvancedSearch;
    setShowAdvancedSearch(willShow);
    if (willShow) {
      fetchedProgressOptions();
    }
  };

  const fetchedUsers = async (project, initiativeTitle, pageNo) => {
    try {
      setLoading(true);
      setInitiativeProgressList([]);
      let url = `/api/InitiativeProgress/GetInitiativeProgress?intProjectId=${project}&pageNumber=${pageNo}`;
      if (initiativeTitle && initiativeTitle.trim() !== "") {
        url += `&strIdealTitle=${encodeURIComponent(initiativeTitle)}`;
      }

      const response = await AxiosInstance1.get(url);
      const result = response.data.data;
      const paginationData = result?.PaginationEntity?.[0];

      if (paginationData) {
        // setTotalPages(paginationData.totalPages);
        setTotalRecords(paginationData.totalRecords);
        setCurrentPage(paginationData.currentPage);
      }
      setInitiativeProgressList(result?.InitiativeProgressEntity);
    } catch (error) {
      toast.error("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchedUsers(projectID, initiativeTitle, currentPage);
  }, [currentPage, pageSize]);

  const handleSearch = () => {
    setCurrentPage(1);
    // Update filter state based on current filter values
    setHasAppliedFilters(checkFiltersApplied(projectID, initiativeTitle));
    fetchedUsers(projectID, initiativeTitle, 1);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };
  console.log(selectedRowData, "sdddd");

  return (
    <>
      <div className="container mt-3">
        {!hasAnyPermission ? (
          <div
            className="text-center mt-4 py-2"
            style={{ backgroundColor: "#F1F1F1" }}
          >
            You are not authorized to view this page.
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-end align-content-center mb-2">
              <Tooltip title={hasAppliedFilters ? "Applied Filter" : "Search"}>
                <img
                  src={hasAppliedFilters ? SearchRedIcon : SearchIcon}
                  alt="Search Icon"
                  className="me-2"
                  onClick={toggleAdvancedSearch}
                  style={{
                    cursor: "pointer",
                  }}
                />
              </Tooltip>
            </div>
            <div className="container-fluid">
              <div className="note-container">
                <span className="note-icon">
                  <Tooltip title="Note">
                    <FontAwesomeIcon
                      icon={faLightbulb}
                      data-bs-toggle="tooltip"
                      data-bs-original-title="Note"
                      style={{
                        color: "#ffd024",
                        borderRadius: "50%",
                        fontSize: "20px",
                      }}
                      onClick={handleDisplayNote}
                    />
                  </Tooltip>
                </span>
                {showNote && (
                  <div className="note-content">
                    <Typography variant="body2" className="note-item note-text">
                      <ColorCircle color={"green"} />
                      Lower Range - Indicates values coincide in the lower range
                      and are indicator of satisfactory project progress.
                    </Typography>
                    <Typography variant="body2" className="note-item note-text">
                      <ColorCircle color={"yellow"} />
                      Middle Range - Indicates values coincide in the middle
                      range and give warning for corrective actions.
                    </Typography>
                    <Typography variant="body2" className="note-item note-text">
                      <ColorCircle color={"red"} />
                      High Range - Indicates values coincide in the upper range
                      and it is a alarming situation as drastic actions need to
                      be taken to avoid any loses.
                    </Typography>
                    <Typography variant="body2" className="note-item note-text">
                      <ColorCircle color={"gray"} />
                      Not Filled
                    </Typography>
                  </div>
                )}
              </div>
              {/* <Box className="" style={{ marginTop: "5px" }}>
                <ProgressCharts
                // Graph={CompletedIni3}
                // NOIData={CompletedIni2}
                // ByOUData={CompletedIni1}
                />
              </Box> */}
              {showAdvancedSearch && (
                <Stack
                  tokens={{ childrenGap: 10 }}
                  styles={{
                    root: {
                      padding: 20,
                      border: "1px solid rgb(237, 235, 233)",
                      borderRadius: "5px",
                      background: "white",
                      marginBottom: "1rem",
                    },
                  }}
                >
                  <Stack horizontal tokens={{ childrenGap: 20 }}>
                    {/* <Stack.Item
                      grow
                      styles={{
                        root: {
                          flexGrow: 1,
                          minWidth: "200px",
                          maxWidth: "300px",
                        },
                      }}
                    >
                      <Label htmlFor="initiativeTitle">Initiative Title</Label>
                      <TextField
                        id="initiativeTitle"
                        name="initiativeTitle"
                        placeholder="Enter Initiative Title"
                        value={initiativeTitle}
                        onChange={handleInitiativeTitleChange}
                      />
                    </Stack.Item> */}
                    <Stack.Item
                      grow
                      styles={{
                        root: {
                          flexGrow: 1,
                          minWidth: "200px",
                          maxWidth: "300px",
                        },
                      }}
                    >
                      <Label htmlFor="project">Project</Label>
                      <Dropdown
                        id="project"
                        placeholder="Select Project"
                        options={projectOptions}
                        directionalHint={DirectionalHint.bottomCenter}
                        onChange={handleProjectChange}
                        selectedKey={projectID}
                      />
                    </Stack.Item>
                  </Stack>
                  <Stack
                    horizontal
                    horizontalAlign="end"
                    tokens={{ childrenGap: 10 }}
                  >
                    <DefaultButton
                      text="Close"
                      onClick={toggleAdvancedSearch}
                    />
                    <DefaultButton
                      text="Clear Search"
                      onClick={handleClearSearch}
                    />
                    <DefaultButton
                      text="Search"
                      primary
                      onClick={handleSearch}
                    />
                  </Stack>
                </Stack>
              )}
              {detailsDrawerOpen && selectedRowData && (
                <ProgressDetailsDrawer
                  isOpen={detailsDrawerOpen}
                  onClose={closeModal}
                  projectId={selectedRowData.projectID}
                  projectName={selectedRowData.project}
                  fromDate={formatDate(selectedRowData.fromDate)}
                  toDate={formatDate(selectedRowData.toDate)}
                />
              )}
              <div style={{ border: "1px solid #e1e1e1", borderRadius: "3px" }}>
                <Table
                  striped
                  borderless
                  hover
                  className={classNames.table}
                  ref={tableRef}
                >
                  <thead>
                    <tr className={classNames.th1}>
                      {/* <th>Initiative Title</th> */}
                      <th>Project</th>
                      <th>End Date</th>
                      <th>Start Date</th>
                      <th className="text-center">Cost</th>
                      <th className="text-center">Risk</th>
                      <th className="text-center">Effort</th>
                      <th className="text-center">Schedule</th>
                      <th className="text-center">Scope</th>
                      <th className="text-center">Overall Status</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="10" style={{ textAlign: "center" }}>
                          <TableSkeleton rows={3} columnWidths={columnWidths} />
                        </td>
                      </tr>
                    ) : totalRecords > 0 ? (
                      initiativeProgressList.map((progress, index) => (
                        <tr key={progress.projectID || index}>
                          {/* <td>{progress.title}</td> */}
                          <td>{progress.project}</td>
                          <td>
                            {progress.endDate
                              ? new Date(progress.endDate).toLocaleDateString(
                                  "en-GB"
                                )
                              : ""}
                          </td>
                          <td>
                            {progress.startDate
                              ? new Date(progress.startDate).toLocaleDateString(
                                  "en-GB"
                                )
                              : ""}
                          </td>
                          <td
                            style={{
                              textAlign: "center",
                              verticalAlign: "bottom",
                            }}
                          >
                            {progress.costColor === "-" ? (
                              "-"
                            ) : (
                              <ColorCircle color={progress.costColor} />
                            )}
                          </td>
                          <td
                            style={{
                              textAlign: "center",
                              verticalAlign: "bottom",
                            }}
                          >
                            {progress.riskColor === "-" ? (
                              "-"
                            ) : (
                              <ColorCircle color={progress.riskColor} />
                            )}
                          </td>
                          <td
                            style={{
                              textAlign: "center",
                              verticalAlign: "bottom",
                            }}
                          >
                            {progress.effortColor === "-" ? (
                              "-"
                            ) : (
                              <ColorCircle color={progress.effortColor} />
                            )}
                          </td>
                          <td
                            style={{
                              textAlign: "center",
                              verticalAlign: "bottom",
                            }}
                          >
                            {progress.scheduleColor === "-" ? (
                              "-"
                            ) : (
                              <ColorCircle color={progress.scheduleColor} />
                            )}
                          </td>
                          <td
                            style={{
                              textAlign: "center",
                              verticalAlign: "bottom",
                            }}
                          >
                            {progress.scopeColor === "-" ? (
                              "-"
                            ) : (
                              <ColorCircle color={progress.scopeColor} />
                            )}
                          </td>
                          <td
                            style={{
                              textAlign: "center",
                              verticalAlign: "bottom",
                            }}
                          >
                            {progress.overallStatus === "-" ? (
                              "-"
                            ) : (
                              <span
                                className="circle d-inline-block"
                                style={{
                                  width: "1rem",
                                  height: "1rem",
                                  borderRadius: "50%",
                                  backgroundColor: getColor(
                                    progress.overallStatus
                                  ),
                                }}
                              ></span>
                              // <ColorCircle color={progress.overallStatus} />
                            )}
                          </td>
                          <td className="text-center">
                            <Tooltip title="View">
                              <VisibilityOutlinedIcon
                                sx={{ fontSize: "1.3rem", fill: "#0000008a" }}
                                onClick={() => handleClick(progress)}
                              />
                            </Tooltip>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="10" style={{ textAlign: "center" }}>
                          There are no items to show in this view.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  // marginTop: "20px",
                }}
              >
                <IconButton
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                  Page {currentPage}
                </Typography>
                <IconButton
                  onClick={handleNextPage}
                  disabled={currentPage === Math.ceil(totalRecords / pageSize)}
                >
                  <ArrowForwardIcon />
                </IconButton>
              </Box>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default InitiativeProgressTable;
