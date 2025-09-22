import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Tooltip,
  IconButton,
  Typography,
  Stack,
  Drawer,
} from "@mui/material";
import { toast } from "react-toastify";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { Container, Col, Row, Nav, Table } from "react-bootstrap";
import ProgressBar from "./ProgressBar";
import ProbabilityImpactMatrix from "./ProbabilityImpactMatrix";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import TableSkeleton from "../InitiativeProgress/TableSkeleton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const DetailsDrawer = ({
  isOpen,
  onClose,
  data,
  projectId,
  projectName,
  fromDate,
  toDate,
}) => {
  const [ideaDetailsOpen, setIdeaDetailsOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [checklistDetailsOpen, setChecklistDetailsOpen] = useState(false);

  // Separate states for different data types
  const [fteResources, setFteResources] = useState([]);
  const [riskDetails, setRiskDetails] = useState([]);
  const [benefitDetails, setBenefitDetails] = useState([]);
  console.log(benefitDetails, "benefitDetails");
  // Separate loading states
  const [fteLoading, setFteLoading] = useState(false);
  const [riskLoading, setRiskLoading] = useState(false);
  const [benefitLoading, setBenefitLoading] = useState(false);

  // Separate pagination states
  const [ftePagination, setFtePagination] = useState({
    totalRecords: 0,
    currentPage: 1,
  });
  const [riskPagination, setRiskPagination] = useState({
    totalRecords: 0,
    currentPage: 1,
  });
  const [benefitPagination, setBenefitPagination] = useState({
    totalRecords: 0,
    currentPage: 1,
  });

  const tableRef = useRef(null);
  const [columnWidths, setColumnWidths] = useState([]);
  const pageSize = 5;

  useEffect(() => {
    if (isOpen && data.entry?.ideaID) {
      switch (data.type) {
        case "FTE":
          if (data.entry?.ideaID) {
            fetchFTEResources(ftePagination.currentPage);
          }
          break;
        case "Risk":
          if (data.entry?.ideaID) {
            fetchRiskDetails(riskPagination.currentPage);
          }
          break;
        case "Benefit":
          if (data.entry?.ideaID) {
            fetchBenefitDetails(benefitPagination.currentPage);
          }
          break;
        default:
          break;
      }
    }
  }, [
    isOpen,
    data.type,
    data.entry?.ideaID,
    ftePagination.currentPage,
    riskPagination.currentPage,
    benefitPagination.currentPage,
  ]);

  const fetchFTEResources = async (page) => {
    setFteLoading(true);
    try {
      let url = `/api/InitiativePrioritization/GetResources?intIdeaID=${data?.entry?.ideaID}&pageNumber=${page}`;
      const response = await AxiosInstance1.get(url);
      const result = response.data.data;
      const paginationData = result?.paginationEntity?.[0];
      if (paginationData) {
        setFtePagination({
          totalRecords: paginationData.totalRecords,
          currentPage: paginationData.currentPage,
        });
      }
      setFteResources(result.parameterViewResourceEntity || []);
    } catch (error) {
      console.error("Error fetching FTE resources:", error);
      toast.error("Error fetching FTE resources");
    } finally {
      setFteLoading(false);
    }
  };

  const fetchRiskDetails = async (page) => {
    setRiskLoading(true);
    try {
      let url = `/api/InitiativePrioritization/GetRiskDetail?intIdeaID=${data?.entry?.ideaID}&pageNumber=${page}`;
      const response = await AxiosInstance1.get(url);
      const result = response.data.data;
      console.log("Risk Details Response:", result);
      const paginationData = result?.PaginationEntity?.[0];
      if (paginationData) {
        setRiskPagination({
          totalRecords: paginationData.totalRecords,
          currentPage: paginationData.currentPage,
        });
      }
      setRiskDetails(result.ParameterViewRiskDetailEntity || []);
    } catch (error) {
      console.error("Error fetching Risk details:", error);
      toast.error("Error fetching Risk details");
    } finally {
      setRiskLoading(false);
    }
  };

  const fetchBenefitDetails = async (page) => {
    setBenefitLoading(true);
    try {
      let url = `/api/InitiativePrioritization/GetBenefitDetail?intIdeaID=${data?.entry?.ideaID}&pageNumber=${page}`;
      const response = await AxiosInstance1.get(url);
      const result = response.data.data;
      const paginationData = result?.paginationEntity?.[0];
      if (paginationData) {
        setBenefitPagination({
          totalRecords: paginationData.totalRecords,
          currentPage: paginationData.currentPage,
        });
      }
      setBenefitDetails({
        checklist: result.parameterBenefitChecklistEntity || [],
        category: result.parameterBenefitCategoryEntity || [],
        objective: result.parameterBenefitObjectiveEntity || [],
        detail: result.parameterViewBenefitDtlEntity || [],
      });
    } catch (error) {
      console.error("Error fetching Benefit details:", error);
      toast.error("Error fetching Benefit details");
    } finally {
      setBenefitLoading(false);
    }
  };

  // FTE Pagination handlers
  const handleFtePreviousPage = () => {
    if (ftePagination.currentPage > 1 && !fteLoading) {
      const prevPage = ftePagination.currentPage - 1;
      setFtePagination((prev) => ({ ...prev, currentPage: prevPage }));
    }
  };

  const handleFteNextPage = () => {
    const totalPages = Math.ceil(ftePagination.totalRecords / pageSize);
    if (ftePagination.currentPage < totalPages && !fteLoading) {
      const nextPage = ftePagination.currentPage + 1;
      setFtePagination((prev) => ({ ...prev, currentPage: nextPage }));
    }
  };

  // Risk Pagination handlers
  const handleRiskPreviousPage = () => {
    if (riskPagination.currentPage > 1 && !riskLoading) {
      const prevPage = riskPagination.currentPage - 1;
      setRiskPagination((prev) => ({ ...prev, currentPage: prevPage }));
    }
  };

  const handleRiskNextPage = () => {
    const totalPages = Math.ceil(riskPagination.totalRecords / pageSize);
    if (riskPagination.currentPage < totalPages && !riskLoading) {
      const nextPage = riskPagination.currentPage + 1;
      setRiskPagination((prev) => ({ ...prev, currentPage: nextPage }));
    }
  };

  // Benefit Pagination handlers
  const handleBenefitPreviousPage = () => {
    if (benefitPagination.currentPage > 1 && !benefitLoading) {
      const prevPage = benefitPagination.currentPage - 1;
      setBenefitPagination((prev) => ({ ...prev, currentPage: prevPage }));
    }
  };

  const handleBenefitNextPage = () => {
    const totalPages = Math.ceil(benefitPagination.totalRecords / pageSize);
    if (benefitPagination.currentPage < totalPages && !benefitLoading) {
      const nextPage = benefitPagination.currentPage + 1;
      setBenefitPagination((prev) => ({ ...prev, currentPage: nextPage }));
    }
  };

  const RiskMatrixSection = () => {
    // Use actual risk data from API response
    const risks = riskDetails.map((risk) => ({
      probability: risk.probability || 1,
      impact: risk.impact || 1,
    }));

    return <ProbabilityImpactMatrix risks={risks} />;
  };

  const renderTypeTitle = () => {
    switch (data.type) {
      case "Risk":
        return <span>Risk Details</span>;
      case "Benefit":
        return <span>Initiative Benefit Details</span>;
      case "FTE":
        return <span>Initiative Resource Details</span>;
      default:
        return <span>No details available.</span>;
    }
  };

  const renderTypeContent = () => {
    switch (data.type) {
      case "Risk":
        return (
          <>
            <div style={{ margin: "0 1em", overflowX: "auto" }}>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Initiative Title</th>
                    <th className="text-center">
                      <span
                        className="circle"
                        style={{
                          backgroundColor: "#81cf09",
                          display: "inline-block",
                        }}
                      ></span>
                    </th>
                    <th className="text-center">
                      <span
                        className="circle"
                        style={{
                          backgroundColor: "#F5C330",
                          display: "inline-block",
                        }}
                      ></span>
                    </th>
                    <th className="text-center">
                      <span
                        className="circle"
                        style={{
                          backgroundColor: "#f55c30",
                          display: "inline-block",
                        }}
                      ></span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{data?.entry?.title}</td>
                    <td className="text-center">0</td>
                    <td className="text-center">0</td>
                    <td className="text-center">0</td>
                  </tr>
                </tbody>
              </Table>
            </div>
            <Stack
              direction="row"
              sx={{
                background: "#E7EDF0",
                padding: "0.2rem 0.8rem",
                margin: "0 0.5rem 0.5rem",
                justifyContent: "space-between",
                flexWrap: "wrap",
              }}
            >
              <Typography variant="subtitle2">Details</Typography>
              {/* <Typography variant="subtitle2">
                Probability Impact Matrix
              </Typography> */}
            </Stack>
            <div
              style={{
                margin: "0 1em",
                overflowX: "auto",
                border: "1px solid #cbcbcb",
                borderRadius: "1em",
              }}
            >
              <Table striped borderless hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th>Risk</th>
                    <th>Probability</th>
                    <th>Impact</th>
                    <th>Rationale</th>
                    <th>Status</th>
                    <th>Identified On</th>
                    <th>Identified By</th>
                  </tr>
                </thead>
                <tbody>
                  {riskLoading ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: "center" }}>
                        <TableSkeleton rows={3} columnWidths={columnWidths} />
                      </td>
                    </tr>
                  ) : riskPagination.totalRecords > 0 ? (
                    riskDetails.map(
                      (risk, index) => (
                        console.log(risk, "risk"),
                        (
                          <tr key={index}>
                            <td>{risk?.description}</td>
                            <td>{risk?.probability}</td>
                            <td>{risk?.weight}</td>
                            <td>{risk?.comment}</td>
                            <td>{risk?.status}</td>
                            <td>
                              {risk?.dateIdentified
                                ? new Date(
                                    risk.dateIdentified
                                  ).toLocaleDateString("en-GB")
                                : ""}
                            </td>
                            <td>{risk?.createdBy}</td>
                          </tr>
                        )
                      )
                    )
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: "center" }}>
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
                marginTop: "10px",
              }}
            >
              <IconButton
                onClick={handleRiskPreviousPage}
                disabled={riskPagination.currentPage === 1}
              >
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                Page {riskPagination.currentPage}
              </Typography>
              <IconButton
                onClick={handleRiskNextPage}
                disabled={
                  riskPagination.currentPage ===
                  Math.ceil(riskPagination.totalRecords / pageSize)
                }
              >
                <ArrowForwardIcon />
              </IconButton>
            </Box>
            {RiskMatrixSection()}
          </>
        );
      case "Benefit":
        return (
          <>
            <div
              style={{
                margin: "0 1em",
                overflowX: "auto",
                border: "1px solid #cbcbcb",
                borderRadius: "1em",
              }}
            >
              <Table striped borderless hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th>Initiative Title</th>
                    <th>Priority Rating</th>
                    <th>Business Strategy</th>
                    <th>Business Value</th>
                    <th>Business Impact</th>
                    <th>Business Feasibility</th>
                  </tr>
                </thead>
                <tbody>
                  {benefitLoading ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: "center" }}>
                        <TableSkeleton rows={3} columnWidths={columnWidths} />
                      </td>
                    </tr>
                  ) : benefitDetails?.detail.length > 0 ? (
                    benefitDetails?.detail?.map(
                      (benefit, index) => (
                        console.log(benefit, "benefit2345"),
                        (
                          <tr key={index}>
                            <td>
                              {benefit?.title}
                            </td>
                            <td>
                              {benefit.responsePresent === 0 ? "<No Response>" : (benefit?.priorityRating === 0 ? "Not Associated" : <ProgressBar value={benefit?.priorityRating} /> ) }
                            </td>
                            <td>
                              {benefit.responsePresent === 0 ? "<No Response>" : (benefit?.priorityRating === 0 ? "Not Associated" : <ProgressBar value={benefit?.businessStrategy} />)  }
                            </td>
                            <td>
                              {benefit?.businessValue || "Not Associated"}
                            </td>
                            <td>
                              {benefit?.businessImpact || "Not Associated"}
                            </td>
                            <td>
                              {benefit?.businessFeasibility || "Not Associated"}
                            </td>
                          </tr>
                        )
                      )
                    )
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: "center" }}>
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
                marginTop: "10px",
              }}
            >
              <IconButton
                onClick={handleBenefitPreviousPage}
                disabled={benefitPagination.currentPage === 1}
              >
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                Page {benefitPagination.currentPage}
              </Typography>
              <IconButton
                onClick={handleBenefitNextPage}
                disabled={
                  benefitPagination.currentPage ===
                  Math.ceil(benefitPagination.totalRecords / pageSize)
                }
              >
                <ArrowForwardIcon />
              </IconButton>
            </Box>
            <Stack
              sx={{
                width: { xs: "90vw", sm: "65vw" },
                padding: "0.8em 0.8em 0",
                position: "relative",
              }}
              onClick={() => setChecklistDetailsOpen(!checklistDetailsOpen)}
            >
              <IconButton
                sx={{ position: "absolute", top: "0.1rem", right: 12 }}
              >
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
                }}
              >
                Prioritization Checklist
              </Typography>
            </Stack>
            {checklistDetailsOpen && (
              <div style={{ display: "flex", gap: "1rem", margin: "1em" }}>
                <div style={{ flex: 2 }}>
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
          </>
        );
      case "FTE":
        return (
          <>
            <div
              style={{
                margin: "0 1em",
                overflowX: "auto",
                border: "1px solid #cbcbcb",
                borderRadius: "1em",
              }}
            >
              <Table
                striped
                borderless
                hover
                responsive
                ref={tableRef}
                className="mb-0"
              >
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Skills</th>
                    <th>Resource-In Date</th>
                    <th>Resource-Out Date</th>
                    <th>FTE</th>
                  </tr>
                </thead>
                <tbody>
                  {fteLoading ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        <TableSkeleton rows={3} columnWidths={columnWidths} />
                      </td>
                    </tr>
                  ) : ftePagination.totalRecords > 0 ? (
                    fteResources.map((resource, index) => (
                      <tr key={index}>
                        <td>{resource?.roleDescription}</td>
                        <td>{resource?.skills}</td>
                        <td>
                          {resource?.tentativeStartDate
                            ? new Date(
                                resource?.tentativeStartDate
                              ).toLocaleDateString("en-GB")
                            : ""}
                        </td>
                        <td>
                          {resource?.tentativeEndDate
                            ? new Date(
                                resource?.tentativeEndDate
                              ).toLocaleDateString("en-GB")
                            : ""}
                        </td>
                        <td>{resource?.resourceEffort}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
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
                marginTop: "10px",
              }}
            >
              <IconButton
                onClick={handleFtePreviousPage}
                disabled={ftePagination.currentPage === 1}
              >
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                Page {ftePagination.currentPage}
              </Typography>
              <IconButton
                onClick={handleFteNextPage}
                disabled={
                  ftePagination.currentPage ===
                  Math.ceil(ftePagination.totalRecords / pageSize)
                }
              >
                <ArrowForwardIcon />
              </IconButton>
            </Box>
          </>
        );
      default:
        return <div>No details available.</div>;
    }
  };

  const renderChecklistTable = () => {
    if (benefitLoading) {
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
                <TableSkeleton rows={2} columnWidths={[150, 200, 120, 100]} />
              </td>
            </tr>
          </tbody>
        </Table>
      );
    }

    if (
      !benefitDetails.checklist ||
      benefitDetails.checklist.length === 0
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
          {benefitDetails?.checklist?.map(
            (item, index) => (
              console.log(item, "item1111"),
              (
                <tr key={index}>
                  <td>{item.respondedBY}</td>
                  <td>{item.checkListName}</td>
                  <td>
                    {item.priorityRating ? (
                      <div style={{ width: "120px", margin: "0 auto" }}>
                        <ProgressBar value={item.priorityRating} />
                      </div>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td>{item.stageName}</td>
                </tr>
              )
            )
          )}
        </tbody>
      </Table>
    );
  };

  const renderCategoryTable = () => {
    if (benefitLoading) {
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
      !benefitDetails.category ||
      benefitDetails.category.length === 0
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
          {benefitDetails.category.map((item, index) => (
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

  console.log(data, "data");
  return (
    <Drawer anchor="right" open={isOpen} onClose={onClose}>
      <Box sx={{ width: { xs: "90vw", sm: "65vw" } }}>
        <Stack sx={{ width: "100%", padding: 1, position: "relative" }}>
          <IconButton
            onClick={onClose}
            sx={{ position: "absolute", top: "0.2rem", right: 12 }}
          >
            <Tooltip title="Close">
              <CloseIcon />
            </Tooltip>
          </IconButton>
          <Typography
            variant="h6"
            style={{
              background: "#E7EDF0",
              width: "100%",
              paddingLeft: "0.8rem",
            }}
          >
            {data.type} Details
          </Typography>
        </Stack>
        <Nav
          variant="tabs"
          activeKey={"initiative"}
          style={{ margin: "0 1em" }}
        >
          <Nav.Item>
            <Nav.Link eventKey="initiative">Initiative</Nav.Link>
          </Nav.Item>
        </Nav>
        <Stack
          sx={{ width: "100%", padding: 1, position: "relative" }}
          onClick={() => setIdeaDetailsOpen(!ideaDetailsOpen)}
        >
          <IconButton sx={{ position: "absolute", top: "0.1rem", right: 12 }}>
            <Tooltip>
              {ideaDetailsOpen ? (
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
            }}
          >
            Initiative Details
          </Typography>
        </Stack>
        {ideaDetailsOpen && (
          <Container
            fluid
            style={{ margin: "0.50rem 0 0.50rem", padding: "0 3.5rem" }}
          >
            <Row className="mb-1">
              <Col xs={12} md={6} className="mb-2 mb-md-0">
                <strong>Initiative Code:</strong> {data?.entry?.initiativeCode}
              </Col>
              <Col xs={12} md={6}>
                <strong>Initiative Title:</strong> {data?.entry?.title}
              </Col>
            </Row>
            <Row className="mb-1">
              <Col xs={12} md={6} className="mb-2 mb-md-0">
                <strong>Planned High Level Start Date: </strong>
                {new Date(data?.entry?.schedulefrom).toLocaleDateString(
                  "en-GB"
                )}
              </Col>
              <Col xs={12} md={6}>
                <strong>Planned High Level End Date: </strong>
                {new Date(data?.entry?.scheduleTo).toLocaleDateString("en-GB")}
              </Col>
            </Row>
            <Row className="mb-1">
              <Col xs={12} md={6} className="mb-2 mb-md-0">
                <strong>Initiative Description:</strong>{" "}
                {data?.entry?.description}
              </Col>
              <Col xs={12} md={6}>
                <strong>Nature of Initiative:</strong>{" "}
                {data?.entry?.natureOfDemand}
              </Col>
            </Row>
          </Container>
        )}
        <Stack
          sx={{ width: "100%", padding: 1, position: "relative" }}
          onClick={() => setDetailsOpen(!detailsOpen)}
        >
          <IconButton sx={{ position: "absolute", top: "0.1rem", right: 12 }}>
            <Tooltip>
              {detailsOpen ? (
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
            }}
          >
            {renderTypeTitle()}
          </Typography>
        </Stack>
        {detailsOpen && <>{renderTypeContent()}</>}
      </Box>
    </Drawer>
  );
};

export default DetailsDrawer;
