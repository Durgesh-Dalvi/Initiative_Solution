import React, { useState, useEffect, useRef } from "react";
import { DefaultButton, Dropdown, Label } from "@fluentui/react";
import { Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { Table } from "react-bootstrap";
import TableSkeleton from "app/views/InitiativeTracking/InitiativeProgress/TableSkeleton";
import ProgressBar from "../ProgressBar";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";

const BenefitPage = () => {
  const [initiativeTitles, setInitiativeTitles] = useState([]);
  const [pagination, setPagination] = useState({
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 5,
  });
  const [checklistDetailsOpen, setChecklistDetailsOpen] = useState(false);
  const [priorityChecklistOpen, setPriorityChecklistOpen] = useState(false);
  const [loading, setLoading] = useState(false); // Changed to false initially
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedIdeaId, setSelectedIdeaId] = useState(null);
  const [benefitDetails, setBenefitDetails] = useState({
    parameterBenefitChecklistEntity: [],
    parameterBenefitCategoryEntity: [],
    parameterBenefitObjectiveEntity: [],
  });
  const [natureOfDemandOptions, setNatureOfDemandOptions] = useState([]);
  const [selectedNatureOfDemandId, setSelectedNatureOfDemandId] = useState(null);
  const [dropdownLoading, setDropdownLoading] = useState(true);
  const [columnWidths, setColumnWidths] = useState([]);
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata.employeeId;
  const tableRef = useRef(null);

  // Fetch dropdown options
  const fetchDropdownOptions = async () => {
    setDropdownLoading(true);
    try {
      const url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi`;
      const response = await AxiosInstance1.get(url);
      const data = response.data.data.listInitiativeDetailDropDownEntity;
      
      // Transform data for Fluent UI Dropdown
      const options = data.map(item => ({
        key: item.id,
        text: item.name
      }));
      
      setNatureOfDemandOptions(options);
      
      // Auto-select first option if available
      if (options.length > 0) {
        const firstOptionId = options[0].key;
        setSelectedNatureOfDemandId(firstOptionId);
        // Load initial data with first option
        fetchData(1, true, firstOptionId);
        setInitialDataLoaded(true);
      }
      
      console.log("Dropdown Options:", options);
    } catch (error) {
      console.error("Dropdown fetch error:", error.message);
      setNatureOfDemandOptions([]);
    } finally {
      setDropdownLoading(false);
    }
  };

  const fetchData = async (pageNumber = 1, autoSelectFirst = false, intNatureOfDemandID = null) => {
    setLoading(true);
    try {
      // Use the provided intNatureOfDemandID or the selected one
      const demandId = intNatureOfDemandID !== null ? intNatureOfDemandID : selectedNatureOfDemandId;
      
      let url = `api/InitiativePrioritization/GetAllBenefits?pageNumber=${pageNumber}`;
      
      // Add intNatureOfDemandID parameter if available
      if (demandId !== null && demandId !== undefined) {
        url += `&intNatureOfDemandID=${demandId}`;
      }

      console.log("Fetching data with URL:", url, "Demand ID:", demandId);

      const response = await AxiosInstance1.get(url);
      const data = response.data.data;

      setInitiativeTitles(data.parameterViewBenefitEntity || []);

      // Set pagination info
      if (data.paginationEntity && data.paginationEntity.length > 0) {
        setPagination(data.paginationEntity[0]);
      }

      // Auto-select first row if available and no idea is selected
      if (
        (autoSelectFirst || !selectedIdeaId) &&
        data.parameterViewBenefitEntity &&
        data.parameterViewBenefitEntity.length > 0
      ) {
        const firstItem = data.parameterViewBenefitEntity[0];
        if (
          firstItem.parameterViewBenefitDtl &&
          firstItem.parameterViewBenefitDtl.length > 0
        ) {
          const firstIdeaId = firstItem.parameterViewBenefitDtl[0].ideaID;
          setSelectedIdeaId(firstIdeaId);
          fetchBenefitDetails(firstIdeaId);
        }
      }

      console.log(data.parameterViewBenefitEntity, "API Response");
    } catch (error) {
      console.error("Fetch error:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchBenefitDetails = async (ideaId, pageNumber = 1) => {
    setDetailLoading(true);
    try {
      const url = `/api/InitiativePrioritization/GetBenefitDetail?intIdeaID=${ideaId}&pageNumber=${pageNumber}`;

      const response = await AxiosInstance1.get(url);
      const data = response.data.data;

      setBenefitDetails({
        parameterBenefitChecklistEntity:
          data.parameterBenefitChecklistEntity || [],
        parameterBenefitCategoryEntity:
          data.parameterBenefitCategoryEntity || [],
        parameterBenefitObjectiveEntity:
          data.parameterBenefitObjectiveEntity || [],
      });

      console.log("Benefit Details:", data);
    } catch (error) {
      console.error("Benefit Details Fetch error:", error.message);
      setBenefitDetails({
        parameterBenefitChecklistEntity: [],
        parameterBenefitCategoryEntity: [],
        parameterBenefitObjectiveEntity: [],
      });
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  // Removed the useEffect that was automatically fetching data when dropdown changed

  // Measure column widths on initial render
  useEffect(() => {
    if (tableRef.current) {
      const widths = Array.from(tableRef.current.querySelectorAll("th")).map(
        (th) => th.offsetWidth || 100
      );
      setColumnWidths(widths);
    }
  }, [loading]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchData(newPage, true, selectedNatureOfDemandId);
    }
  };

  const handleRowClick = (ideaId) => {
    setSelectedIdeaId(ideaId);
    fetchBenefitDetails(ideaId);
  };

  const handleDropdownChange = (event, option) => {
    if (option) {
      console.log("Dropdown changed to:", option.key, option.text);
      setSelectedNatureOfDemandId(option.key);
    }
  };

  const handleShowClick = () => {
    console.log("Show button clicked with ID:", selectedNatureOfDemandId);
    if (selectedNatureOfDemandId !== null && selectedNatureOfDemandId !== undefined) {
      setSelectedIdeaId(null);
      setBenefitDetails({
        parameterBenefitChecklistEntity: [],
        parameterBenefitCategoryEntity: [],
        parameterBenefitObjectiveEntity: [],
      });
      fetchData(1, true, selectedNatureOfDemandId);
    }
  };

  const renderCellValue = (detail, field) => {
    if (detail.responsePresent === 0) {
      return <span>{`<No Response>`}</span>;
    }

    if (detail.responsePresent === 1) {
      const value = detail[field];

      if (
        (field === "priorityRating" ||
          [
            "businessStrategy",
            "businessValue",
            "businessImpact",
            "businessFeasibility",
          ].includes(field)) &&
        value !== 0
      ) {
        return (
          <div style={{ width: "120px", margin: "0 auto" }}>
            <ProgressBar value={value} />
          </div>
        );
      }

      if (value === 0) {
        return <span>Not Associated</span>;
      }

      return value;
    }

    return detail[field];
  };

  const renderTableRows = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="6" style={{ textAlign: "center" }}>
            <TableSkeleton rows={5} columnWidths={columnWidths} />
          </td>
        </tr>
      );
    }

    if (!initiativeTitles || initiativeTitles.length === 0) {
      return (
        <tr>
          <td colSpan="6" style={{ textAlign: "center" }}>
            There are no items to show in this view.
          </td>
        </tr>
      );
    }

    const rows = [];

    initiativeTitles.forEach((category, categoryIndex) => {
      // Add nature of demand header row
      rows.push(
        <tr
          key={`category-${categoryIndex}`}
          style={{ backgroundColor: "#f8f9fa", fontWeight: "bold" }}
        >
          <td
            colSpan="6"
            style={{ padding: "10px", borderBottom: "2px solid #dee2e6" }}
          >
            {category.natureOfDemand}
          </td>
        </tr>
      );

      // Add detail rows for this category
      if (
        category.parameterViewBenefitDtl &&
        category.parameterViewBenefitDtl.length > 0
      ) {
        category.parameterViewBenefitDtl.forEach((detail, detailIndex) => {
          const isSelected = selectedIdeaId === detail.ideaID;
          rows.push(
            <tr
              key={`detail-${categoryIndex}-${detailIndex}`}
              onClick={() => handleRowClick(detail.ideaID)}
              style={{
                cursor: "pointer",
                backgroundColor: isSelected ? "#e3f2fd" : "transparent",
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.target.parentElement.style.backgroundColor = "#f5f5f5";
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.target.parentElement.style.backgroundColor = "transparent";
                }
              }}
            >
              <td className="idea-title text-decoration-underline">{detail.title}</td>
              <td className="text-center">{renderCellValue(detail, "priorityRating")}</td>
              <td className="text-center">{renderCellValue(detail, "businessStrategy")}</td>
              <td className="text-center">{renderCellValue(detail, "businessValue")}</td>
              <td className="text-center">{renderCellValue(detail, "businessImpact")}</td>
              <td className="text-center">{renderCellValue(detail, "businessFeasibility")}</td>
            </tr>
          );
        });
      } else {
        // If no details, show a placeholder row
        rows.push(
          <tr key={`no-details-${categoryIndex}`}>
            <td
              colSpan="6"
              style={{
                textAlign: "center",
                color: "#666",
              }}
            >
              No details available for this category
            </td>
          </tr>
        );
      }
    });

    return rows;
  };

  const renderChecklistTable = () => {
    if (detailLoading) {
      return (
        <Table striped bordered hover responsive style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Responded By</th>
              <th>Priority Checklist</th>
              <th className="text-center">Priority Rating</th>
              <th>Stage</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                <TableSkeleton rows={3} columnWidths={[150, 200, 120, 100]} />
              </td>
            </tr>
          </tbody>
        </Table>
      );
    }

    if (
      !benefitDetails.parameterBenefitChecklistEntity ||
      benefitDetails.parameterBenefitChecklistEntity.length === 0
    ) {
      return (
        <Table striped bordered hover responsive style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Responded By</th>
              <th>Priority Checklist</th>
              <th className="text-center">Priority Rating</th>
              <th>Stage</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                No checklist data available
              </td>
            </tr>
          </tbody>
        </Table>
      );
    }

    return (
      <Table striped bordered hover responsive style={{ marginTop: "10px" }}>
        <thead>
          <tr>
            <th>Responded By</th>
            <th>Priority Checklist</th>
            <th className="text-center">Priority Rating</th>
            <th>Stage</th>
          </tr>
        </thead>
        <tbody>
          {benefitDetails.parameterBenefitChecklistEntity.map((item, index) => (
            <tr key={index}>
              <td>{item.respondedBY || "N/A"}</td>
              <td>{item.checkListName || "N/A"}</td>
              <td>
                {item.priorityRating ? (
                  <div style={{ width: "120px", margin: "0 auto" }}>
                    <ProgressBar value={item.priorityRating} />
                  </div>
                ) : (
                  "N/A"
                )}
              </td>
              <td>{item.stageName || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  };

  const renderCategoryTable = () => {
    if (detailLoading) {
      return (
        <Table striped bordered hover responsive style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Category</th>
              <th className="text-center">Category Rating</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="2" style={{ textAlign: "center" }}>
                <TableSkeleton rows={3} columnWidths={[200, 120]} />
              </td>
            </tr>
          </tbody>
        </Table>
      );
    }

    if (
      !benefitDetails.parameterBenefitCategoryEntity ||
      benefitDetails.parameterBenefitCategoryEntity.length === 0
    ) {
      return (
        <Table striped bordered hover responsive style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Category</th>
              <th className="text-center">Category Rating</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="2" style={{ textAlign: "center" }}>
                No category data available
              </td>
            </tr>
          </tbody>
        </Table>
      );
    }

    return (
      <Table striped bordered hover responsive style={{ marginTop: "10px" }}>
        <thead>
          <tr>
            <th>Category</th>
            <th className="text-center">Category Rating</th>
          </tr>
        </thead>
        <tbody>
          {benefitDetails.parameterBenefitCategoryEntity.map((item, index) => (
            <tr key={index}>
              <td>{item.category || "N/A"}</td>
              <td className="text-center">
                {item.categoryRating ? (
                  <div style={{ width: "120px", margin: "0 auto" }}>
                    <ProgressBar value={item.categoryRating} />
                  </div>
                ) : (
                  <div style={{ width: "120px", margin: "0 auto" }}>
                    <ProgressBar value={item.categoryRating} />
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  };

  return (
    <>
      <Stack
        tokens={{ root: { childrenGap: 20 } }}
        horizontal
        wrap
        justifyContent="flex-end"
        flexDirection="row"
        marginBottom={1}
      >
        <Stack horizontal grow flexDirection="row">
          <Label htmlFor="noi">Nature of Initiative</Label>
          <Dropdown
            id="noi"
            placeholder={dropdownLoading ? "Loading..." : "Select Nature of Initiative"}
            options={natureOfDemandOptions}
            selectedKey={selectedNatureOfDemandId}
            onChange={handleDropdownChange}
            disabled={dropdownLoading}
            styles={{
              root: {
                flexGrow: 1,
                // minWidth: "200px",
                maxWidth: "200px",
                margin: "0 1em 0 0.25em",
              },
            }}
          />
        </Stack>
        <Stack horizontal horizontalAlign="end" tokens={{ childrenGap: 10 }}>
          <DefaultButton
            text="Show"
            primary
            onClick={handleShowClick}
            disabled={!selectedNatureOfDemandId || loading || dropdownLoading}
          />
        </Stack>
      </Stack>

      <Table striped bordered hover responsive ref={tableRef}>
        <thead>
          <tr>
            <th>Initiative Title</th>
            <th className="text-center">Priority Rating</th>
            <th className="text-center">Business Strategy</th>
            <th className="text-center">Business Value</th>
            <th className="text-center">Business Impact</th>
            <th className="text-center">Business Feasibility</th>
          </tr>
        </thead>
        <tbody>{renderTableRows()}</tbody>
      </Table>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          // gap: 2,
        }}
      >
        <IconButton
          onClick={() => handlePageChange(pagination.currentPage - 1)}
          disabled={pagination.currentPage <= 1}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
          Page {pagination.currentPage}
        </Typography>
        <IconButton
          onClick={() => handlePageChange(pagination.currentPage + 1)}
          disabled={pagination.currentPage >= pagination.totalPages}
        >
          <ArrowForwardIcon />
        </IconButton>
      </Box>

      <Stack
        sx={{ paddingTop: "1em", position: "relative" }}
        onClick={() => setPriorityChecklistOpen(!priorityChecklistOpen)}
      >
        <IconButton sx={{ position: "absolute", top: "0.1em", right: 5 }}>
          <Tooltip>
            {priorityChecklistOpen ? (
              <KeyboardArrowUpIcon />
            ) : (
              <KeyboardArrowDownIcon />
            )}
          </Tooltip>
        </IconButton>
        <Typography
          variant="subtitle2"
          style={{
            background: "#E7EDF0",
            width: "100%",
            padding: "0 0 0.1rem 0.8rem",
            cursor: "pointer",
          }}
        >
           Prioritization Checklist Details
        </Typography>
      </Stack>
      {priorityChecklistOpen && (
        <div style={{ display: "flex", gap: "20px", marginTop: "10px" }}>
          <div style={{ flex: 1 }}>
            <Typography
              variant="substring2"
              style={{ marginBottom: "10px", fontWeight: "bold" }}
            >
              Priority Checklist
            </Typography>
            {renderChecklistTable()}
          </div>
          <div style={{ flex: 1 }}>
            <Typography
              variant="substring2"
              style={{ marginBottom: "10px", fontWeight: "bold" }}
            >
              Category Details
            </Typography>
            {renderCategoryTable()}
          </div>
        </div>
      )}

      <Stack
        sx={{ padding: "1em 0", position: "relative" }}
        onClick={() => setChecklistDetailsOpen(!checklistDetailsOpen)}
      >
        <IconButton sx={{ position: "absolute", top: "0.1em", right: 5 }}>
          <Tooltip>
            {checklistDetailsOpen ? (
              <KeyboardArrowUpIcon />
            ) : (
              <KeyboardArrowDownIcon />
            )}
          </Tooltip>
        </IconButton>
        <Typography
          variant="subtitle2"
          style={{
            background: "#E7EDF0",
            width: "100%",
            padding: "0 0 0.1rem 0.8rem",
            cursor: "pointer",
          }}
        >
          Checklist Details
        </Typography>
      </Stack>
      {checklistDetailsOpen && <span>checklist</span>}
      <>
        <Stack
          sx={{
            background: "#E7EDF0",
            padding: "0 0 0.1rem 0.8rem",
          }}
        >
          <Typography variant="subtitle2">
            Objectives and Planned Results of Proposed Program
          </Typography>
        </Stack>
        {benefitDetails.parameterBenefitObjectiveEntity.map((item, index) => (
          <Typography key={index} variant="subtitle1">
            {item.objectives}
          </Typography>
        ))}
      </>
    </>
  );
};

export default BenefitPage;