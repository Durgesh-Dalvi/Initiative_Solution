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
import "../Prioritization.css";

const RiskPage = () => {
  const [initiativeTitles, setInitiativeTitles] = useState([]);
  const [pagination, setPagination] = useState({
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 5,
  });
  const [checklistDetailsOpen, setChecklistDetailsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedIdeaId, setSelectedIdeaId] = useState(null);
  const [riskDetails, setRiskDetails] = useState({
    ParameterViewRiskDetailEntity: [],
    ParameterViewRiskProbabilityEntity: [],
  });
  const [natureOfDemandOptions, setNatureOfDemandOptions] = useState([]);
  const [selectedNatureOfDemandId, setSelectedNatureOfDemandId] =
    useState(null);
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

      const options = data.map((item) => ({
        key: item.id,
        text: item.name,
      }));

      setNatureOfDemandOptions(options);

      if (options.length > 0) {
        const firstOptionId = options[0].key;
        setSelectedNatureOfDemandId(firstOptionId);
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

  const fetchData = async (
    pageNumber = 1,
    autoSelectFirst = false,
    intNatureOfDemandID = null
  ) => {
    setLoading(true);
    try {
      const demandId =
        intNatureOfDemandID !== null
          ? intNatureOfDemandID
          : selectedNatureOfDemandId;

      let url = `api/InitiativePrioritization/GetAllRisks?pageNumber=${pageNumber}`;

      if (demandId !== null && demandId !== undefined) {
        url += `&intNatureOfDemandID=${demandId}`;
      }
      const response = await AxiosInstance1.get(url);
      const data = response.data.data;

      setInitiativeTitles(data.paramViewRiskNodEntity || []);

      if (data.paginationEntity && data.paginationEntity.length > 0) {
        setPagination(data.paginationEntity[0]);
      }

      if (
        (autoSelectFirst || !selectedIdeaId) &&
        data.paramViewRiskNodEntity &&
        data.paramViewRiskNodEntity.length > 0
      ) {
        const firstItem = data.paramViewRiskNodEntity[0];
        if (
          firstItem.parameterViewRiskEntities &&
          firstItem.parameterViewRiskEntities.length > 0
        ) {
          const firstIdeaId =
            firstItem.parameterViewRiskEntities[0].initiativeID;
          setSelectedIdeaId(firstIdeaId);
          fetchRiskDetails(firstIdeaId);
        }
      }

      console.log(data.paramViewRiskNodEntity, "API Response");
    } catch (error) {
      console.error("Fetch error:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRiskDetails = async (ideaId, pageNumber = 1) => {
    setDetailLoading(true);
    try {
      const url = `/api/InitiativePrioritization/GetRiskDetail?intIdeaID=${ideaId}&pageNumber=${pageNumber}`;

      const response = await AxiosInstance1.get(url);
      const data = response.data.data;

      setRiskDetails({
        ParameterViewRiskDetailEntity: data.ParameterViewRiskDetailEntity || [],
        ParameterViewRiskProbabilityEntity:
          data.ParameterViewRiskProbabilityEntity || [],
      });

      console.log("Risk Details:", data);
    } catch (error) {
      console.error("Risk Details Fetch error:", error.message);
      setRiskDetails({
        ParameterViewRiskDetailEntity: [],
        ParameterViewRiskProbabilityEntity: [],
      });
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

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
    fetchRiskDetails(ideaId);
  };

  const handleDropdownChange = (event, option) => {
    if (option) {
      console.log("Dropdown changed to:", option.key, option.text);
      setSelectedNatureOfDemandId(option.key);
    }
  };

  const handleShowClick = () => {
    console.log("Show button clicked with ID:", selectedNatureOfDemandId);
    if (
      selectedNatureOfDemandId !== null &&
      selectedNatureOfDemandId !== undefined
    ) {
      setSelectedIdeaId(null);
      setRiskDetails({
        ParameterViewRiskDetailEntity: [],
        ParameterViewRiskProbabilityEntity: [],
      });
      fetchData(1, true, selectedNatureOfDemandId);
    }
  };

  // Risk Heat Map Component
  const RiskHeatMap = () => {
    const { ParameterViewRiskProbabilityEntity } = riskDetails;

    // Create a 5x5 matrix using API data with probability, weight, color, and riskCount
    const createHeatMapData = () => {
      // Initialize empty matrix
      const matrix = Array(5)
        .fill()
        .map(() => Array(5).fill(null));

      // Fill matrix with API data
      ParameterViewRiskProbabilityEntity.forEach((item) => {
        const probability = item.probability || 1; // 1-5 scale
        const impact = item.weight || 1; // weight is used as impact (1-5 scale)

        // Convert to array indices (0-4)
        const probIndex = Math.max(0, Math.min(4, probability - 1));
        const impactIndex = Math.max(0, Math.min(4, 5 - impact)); // Reverse for display (5 at top)

        matrix[impactIndex][probIndex] = {
          probability: probability,
          impact: impact,
          color: item.color || "#f8f9fa",
          riskCount: item.riskCount || 0,
        };
      });

      return matrix;
    };

    const heatMapData = createHeatMapData();

    return (
      <div
        style={{
          padding: "1rem",
          backgroundColor: "#fff",
          border: "1px solid #dee2e6",
          borderRadius: "1em",
        }}
      >
        <Typography
          variant="h6"
          style={{
            marginBottom: "1rem",
            textAlign: "center",
            fontSize: "16px",
            fontWeight: "bold",
          }}
        >
          Risk Heat Map
        </Typography>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Y-axis label */}
          <div
            style={{
              transform: "rotate(-90deg)",
              fontWeight: "bold",
              color: "#495057",
              fontSize: "14px",
              whiteSpace: "nowrap",
            }}
          >
            Probability
          </div>

          <div style={{ display: "flex", alignItems: "center" }}>
            {/* Y-axis numbers (side of heat map) */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center",
                marginRight: "10px",
                fontSize: "12px",
                color: "#495057",
                fontWeight: "bold",
                paddingBottom: "3rem",
                gap: "2rem",
              }}
            >
              <span>5</span>
              <span>4</span>
              <span>3</span>
              <span>2</span>
              <span>1</span>
            </div>

            <div>
              {/* Heat map grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, 50px)",
                }}
              >
                {heatMapData.map((row, rowIndex) =>
                  row.map((cell, colIndex) => {
                    const displayValue =
                      cell && cell.riskCount >= 1 ? cell.riskCount : "";
                    const backgroundColor = cell ? cell.color : "#f8f9fa";
                    const probability = colIndex + 1;
                    const impact = 5 - rowIndex;

                    return (
                      <Tooltip
                        key={`${rowIndex}-${colIndex}`}
                        title={`Probability: ${probability}, Impact: ${impact}${
                          cell ? `, Count: ${cell.riskCount}` : ""
                        }`}
                      >
                        <div
                          style={{
                            width: "50px",
                            height: "50px",
                            backgroundColor: backgroundColor,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor:
                              cell && cell.riskCount > 0
                                ? "pointer"
                                : "default",
                            fontWeight: "bold",
                            color: cell && cell.riskCount > 0 ? "#000" : "#666",
                            fontSize: "14px",
                            border: "1px solid #fff",
                          }}
                        >
                          {displayValue}
                        </div>
                      </Tooltip>
                    );
                  })
                )}
              </div>

              {/* X-axis numbers */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  width: "254px", // 5 * 50px + 4 * 1px gaps + 2px border
                  marginTop: "10px",
                  fontSize: "12px",
                  color: "#495057",
                  fontWeight: "bold",
                  paddingLeft: "23px",
                  paddingRight: "23px",
                }}
              >
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
              </div>

              {/* X-axis label */}
              <div
                style={{
                  textAlign: "center",
                  marginTop: "10px",
                  fontWeight: "bold",
                  color: "#495057",
                  fontSize: "14px",
                }}
              >
                Impact
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTableRows = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="4" style={{ textAlign: "center" }}>
            <TableSkeleton rows={5} columnWidths={columnWidths} />
          </td>
        </tr>
      );
    }

    if (!initiativeTitles || initiativeTitles.length === 0) {
      return (
        <tr>
          <td colSpan="4" style={{ textAlign: "center" }}>
            There are no items to show in this view.
          </td>
        </tr>
      );
    }

    const rows = [];

    initiativeTitles.forEach((category, categoryIndex) => {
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

      if (
        category.parameterViewRiskEntities &&
        category.parameterViewRiskEntities.length > 0
      ) {
        category.parameterViewRiskEntities.forEach((detail, detailIndex) => {
          const isSelected = selectedIdeaId === detail.initiativeID;
          rows.push(
            <tr
              key={`detail-${categoryIndex}-${detailIndex}`}
              onClick={() => handleRowClick(detail.initiativeID)}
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
              <td className="idea-title text-decoration-underline">
                {detail.title}
              </td>
              <td className="text-center">{detail.green}</td>
              <td className="text-center">{detail.yellow}</td>
              <td className="text-center">{detail.red}</td>
            </tr>
          );
        });
      } else {
        rows.push(
          <tr key={`no-details-${categoryIndex}`}>
            <td
              colSpan="4"
              style={{
                textAlign: "center",
                color: "#666",
              }}
            >
              No details available for this category.
            </td>
          </tr>
        );
      }
    });

    return rows;
  };

  const renderRiskDetailsTable = () => {
    const { ParameterViewRiskDetailEntity } = riskDetails;

    if (detailLoading) {
      return (
        <tr>
          <td colSpan="7" style={{ textAlign: "center" }}>
            <TableSkeleton
              rows={3}
              columnWidths={[200, 100, 100, 150, 100, 120, 120]}
            />
          </td>
        </tr>
      );
    }

    if (
      !ParameterViewRiskDetailEntity ||
      ParameterViewRiskDetailEntity.length === 0
    ) {
      return (
        <tr>
          <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>
            {selectedIdeaId
              ? "No risk details available for selected initiative."
              : "Select an initiative to view risk details."}
          </td>
        </tr>
      );
    }

    const rows = [];

    // Group risks by category
    const groupedRisks = ParameterViewRiskDetailEntity.reduce((acc, risk) => {
      const category = risk.riskCategory;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(risk);
      return acc;
    }, {});

    Object.entries(groupedRisks).forEach(([category, risks]) => {
      // Add category header
      rows.push(
        <tr key={`category-${category}`}>
          <td colSpan="7" className="bgskyblue">
            <strong>{category}</strong>
          </td>
        </tr>
      );

      // Add risk rows
      risks.forEach((risk, index) => {
        rows.push(
          <tr key={`risk-${category}-${index}`}>
            <td>{risk.description}</td>
            <td>{risk.probability}</td>
            <td>{risk.weight}</td>
            <td>{risk.comment}</td>
            <td>{risk.status}</td>
            <td>{new Date(risk.dateIdentified).toLocaleDateString("en-GB")}</td>
            <td>{risk.createdBy}</td>
          </tr>
        );
      });
    });

    return rows;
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
            placeholder={
              dropdownLoading ? "Loading..." : "Select Nature of Initiative"
            }
            options={natureOfDemandOptions}
            selectedKey={selectedNatureOfDemandId}
            onChange={handleDropdownChange}
            disabled={dropdownLoading}
            styles={{
              root: {
                flexGrow: 1,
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
            <th className="text-center">
              <span
                className="circle d-inline-block"
                style={{ backgroundColor: "#81cf09" }}
              ></span>
            </th>
            <th className="text-center">
              <span
                className="circle d-inline-block"
                style={{ backgroundColor: "#f5c330" }}
              ></span>
            </th>
            <th className="text-center">
              <span
                className="circle d-inline-block"
                style={{ backgroundColor: "#f55c30" }}
              ></span>
            </th>
          </tr>
        </thead>
        <tbody>{renderTableRows()}</tbody>
      </Table>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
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
        sx={{
          background: "#E7EDF0",
          padding: "0.3em 0.8em",
          margin: "1em 0",
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="subtitle2">Details</Typography>
        <Typography variant="subtitle2">Probability Impact Matrix</Typography>
      </Stack>

      {/* Side by side layout for table and heat map */}
      <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
        {/* Risk Details Table */}
        <div style={{ flex: "2" }}>
          <Table bordered striped hover>
            <thead>
              <tr className="sm-wid">
                <th>Risks</th>
                <th>Probability</th>
                <th>Impact</th>
                <th width="19%">Rationale</th>
                <th>Status</th>
                <th>Identified on</th>
                <th>Identified by</th>
              </tr>
            </thead>
            <tbody>{renderRiskDetailsTable()}</tbody>
          </Table>
        </div>

        {/* Risk Heat Map */}
        <div style={{ flex: "1", minWidth: "350px" }}>
          <RiskHeatMap />
        </div>
      </div>
    </>
  );
};

export default RiskPage;
