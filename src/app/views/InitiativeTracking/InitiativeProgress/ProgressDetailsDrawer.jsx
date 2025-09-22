import React, { useState, useEffect } from "react";

import Table from "react-bootstrap/Table";

import Form from "react-bootstrap/Form";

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
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import { TextField } from "@fluentui/react";
import "./Progress.css";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const ProgressDetailsDrawer = ({
  isOpen,
  onClose,
  projectId,
  projectName,
  fromDate,
  toDate,
}) => {
  const [showNote, setShowNote] = useState(true);
  const [progressData, setProgressData] = useState({
    cost: "",
    costComments: "",
    risk: "",
    riskComments: "",
    effort: "",
    effortComments: "",
    schedule: "",
    scheduleComments: "",
    scope: "",
    scopeComments: "",
    status: "",
    generalRemarks: "",
    escalations: "",
    approverComments: "",
    fromDate: "",
    toDate: "",
  });


  const handleDisplayNote = () => {
    setShowNote(!showNote);
  };

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        const response = await AxiosInstance1.get(
          `/api/InitiativeProgress/GetInitiativeProgressDetail`,
          {
            params: {
              intProjectID: projectId,
              dtFromDate: fromDate,
              dtToDate: toDate,
            },
          }
        );

        const data =
          response.data?.data.InitiativeProgressCRESSEntity?.[0] || [];

        if (data) {

          setProgressData({
            cost: data.cost ?? "",
            costComments: data.costComments ?? "",
            risk: data.risk ?? "",
            riskComments: data.riskComments ?? "",
            effort: data.effort ?? "",
            effortComments: data.effortComments ?? "",
            scope: data.scope ?? "",
            scopeComments: data.scopeComments ?? "",
            schedule: data.schedule ?? "",
            scheduleComments: data.scheduleComments ?? "",
            fromDate: data.fromDate ?? "",
            toDate: data.toDate ?? "",
            status: data.status ?? "",
            generalRemarks: data.generalRemarks ?? "",
            escalations: data.escalations ?? "",
            approverComments: data.approverComments ?? "",
          });
        }
      } catch (error) {
        console.error("Error fetching progress data", error);
      }
    };

    fetchProgressData();
  }, []);

  const handleInputChange = (e, newValue, field) => {
    setProgressData((prev) => ({
      ...prev,
      [field]: newValue,
    }));
  };

  // Helper function to truncate text for responsive display

  const getTruncatedText = (text, maxLength = 130) => {
    if (!text) return "";

    return text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
  };

  // Helper function to render description cell with tooltip

  const renderDescriptionCell = (comment) => (
    <td>
      <div className="cress-value-comment">
        <Tooltip title={comment || ""} arrow placement="top">
          <Typography
            variant="body2"
            style={{
              whiteSpace: "pre-wrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "100%",
              cursor: comment ? "pointer" : "default",
            }}
          >
            {getTruncatedText(comment)}
          </Typography>
        </Tooltip>
      </div>
    </td>
  );

  // Helper function to render text with tooltip for long content

  const renderTextWithTooltip = (text, maxLines = 2) => {
    if (!text) return "";

    const lines = text.split("\n");
    const shouldShowTooltip = lines.length > maxLines || text.length > 5;
    const displayText = shouldShowTooltip
      ? lines.slice(0, maxLines).join("\n") +
        (lines.length > maxLines ? "..." : "")
      : text;

    if (shouldShowTooltip) {
      return (
        <Tooltip title={text} arrow placement="top" sx={{ maxWidth: 400 }}>
          <Typography
            variant="body2"
            sx={{
              cursor: "pointer",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              display: "-webkit-box",
              WebkitLineClamp: maxLines,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {displayText}
          </Typography>
        </Tooltip>
      );
    }

    return (
      <Typography
        variant="body2"
        sx={{
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {displayText}
      </Typography>
    );
  };

  // Helper function to render value cell

  const renderValueCell = (value, unit) => (
    <td style={{ padding: "0.6rem", minWidth: "80px" }}>
      <span className="cress-value-input">{value}</span>
      <span className="unit" style={{ marginLeft: "4px" }}>
        ({unit})
      </span>
    </td>
  );

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "95vw", sm: "80vw", md: "65vw", lg: "65vw", xl: "65vw" },
          maxWidth: "65vw",
        },
      }}
    >
      <Box>
        <Stack
          sx={{
            width: "100%",
            padding: 1,
            position: "relative",
          }}
        >
          <IconButton
            onClick={onClose}
            sx={{ position: "absolute", right: 12, zIndex: 1 }}
          >
            <Tooltip title="Close">
              <CloseIcon />
            </Tooltip>
          </IconButton>
          <Typography
            variant="h6"
            sx={{
              background: "#E7EDF0",
              width: "100%",
              paddingLeft: { xs: "0.5rem", sm: "0.8rem" },
              paddingRight: { xs: "2.5rem", sm: "3rem" },
              paddingY: "0.5rem",
              fontSize: { xs: "0.9rem", sm: "1rem", md: "1.25rem" },
              wordBreak: "break-word",
              lineHeight: { xs: 1.2, sm: 1.3, md: 1.4 },
            }}
          >
            Project Health Sheet
          </Typography>
        </Stack>

        <Stack direction="row" sx={{ padding: "0 1rem" }}>
          <span className="note-title note-icon">
            <Tooltip title="Note">
              <FontAwesomeIcon
                icon={faLightbulb}
                data-bs-toggle="tooltip"
                data-bs-original-title="Note"
                style={{
                  color: "#ffd024",
                  borderRadius: "50%",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
                onClick={handleDisplayNote}
              />
            </Tooltip>
          </span>
          {showNote && (
            <Stack sx={{ marginLeft: 1, flex: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
              >
                C - Cost - Percentage Cost Variance of the project as on
                reporting date
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
              >
                R - Risk - Number of Risks occured during the reporting
                frequency
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
              >
                E - Effort - Percentage Effort Variance of the project as on
                reporting date
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
              >
                S - Schedule - Percentage Schedule Variance of the project as on
                reporting date
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
              >
                S - Scope - Percentage Scope changes in the project during the
                reporting frequency
              </Typography>
            </Stack>
          )}
        </Stack>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            margin: "0.5rem",
            background: "#E7EDF0",
            padding: "0.5rem 0.8rem",
            flexWrap: "wrap",
          }}
        >
          <div className="project-info">
            <Typography
              variant="subtitle2"
              sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
            >
              Project:
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
                wordBreak: "break-word",
              }}
            >
              {projectName}
            </Typography>
          </div>
          <div className="project-info">
            <Typography
              variant="subtitle2"
              sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
            >
              Status:
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
              }}
            >
              {progressData.status}
            </Typography>
          </div>
          <div className="project-info">
            <Typography
              variant="subtitle2"
              sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
            >
              From Date:
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
              }}
            >
              {progressData.fromDate
                ? new Date(progressData.fromDate).toLocaleDateString("en-GB")
                : ""}
            </Typography>
          </div>
          <div className="project-info">
            <Typography
              variant="subtitle2"
              sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
            >
              To Date:
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
              }}
            >
              {progressData.toDate
                ? new Date(progressData.toDate).toLocaleDateString("en-GB")
                : ""}
            </Typography>
          </div>
        </Stack>

        <div
          style={{
            margin: "0 1em 1em",
            border: "1px solid #cbcbcb",
            borderRadius: "1em",
            overflow: "hidden",
          }}
        >
          <Table striped borderless hover style={{ marginBottom: 0 }}>
            <thead style={{ borderBottom: "1px solid #cbcbcb" }}>
              <tr>
                <th
                  style={{
                    width: "15%",
                    verticalAlign: "middle",
                    padding: "12px 8px",
                    textAlign: "left",
                  }}
                >
                  CRESS
                </th>
                <th
                  style={{
                    width: "15%",
                    verticalAlign: "middle",
                    padding: "12px 8px",
                    textAlign: "left",
                  }}
                >
                  Value
                </th>
                <th
                  style={{
                    width: "70%",
                    verticalAlign: "middle",
                    padding: "12px 8px",
                    textAlign: "left",
                  }}
                >
                  Description
                </th>
              </tr>
            </thead>
            <tbody>
              {progressData ? (
                <>
                  <tr key={1}>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <Typography variant="body2" color="textPrimary">
                        C - Cost
                      </Typography>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        textAlign: "left",
                        height: "50px",
                      }}
                    >
                      <span className="cress-value-input">
                        {progressData.cost ? progressData.cost : "-"}
                      </span>
                      <span
                        className={progressData.cost ? "unit" : "unit ms-1"}
                      >
                        (%)
                      </span>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <div className="cress-value-comment">
                        <Tooltip
                          title={progressData.costComments || ""}
                          arrow
                          placement="top"
                        >
                          <Typography
                            variant="body2"
                            style={{
                              whiteSpace: "pre-wrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100%",
                              cursor: progressData.costComments
                                ? "pointer"
                                : "default",
                            }}
                          >
                            {renderTextWithTooltip(progressData.costComments)}
                          </Typography>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                  <tr key={2}>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <Typography variant="body2" color="textPrimary">
                        R - Risk
                      </Typography>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        textAlign: "left",
                        height: "50px",
                      }}
                    >
                      <span className="cress-value-input">
                        {progressData.risk ? progressData.risk : "-"}
                      </span>
                      <span
                        className={progressData.risk ? "unit" : "unit ms-1"}
                      >
                        (Nos)
                      </span>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <div className="cress-value-comment">
                        <Tooltip
                          title={progressData.riskComments || ""}
                          arrow
                          placement="top"
                        >
                          <Typography
                            variant="body2"
                            style={{
                              whiteSpace: "pre-wrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100%",
                              cursor: progressData.riskComments
                                ? "pointer"
                                : "default",
                            }}
                          >
                            {getTruncatedText(progressData.riskComments)}
                          </Typography>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                  <tr key={3}>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <Typography variant="body2" color="textPrimary">
                        E - Effort
                      </Typography>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        textAlign: "left",
                        height: "50px",
                      }}
                    >
                      <span className="cress-value-input">
                        {progressData.effort ? progressData.effort : "-"}
                      </span>
                      <span
                        className={progressData.effort ? "unit" : "unit ms-1"}
                      >
                        (%)
                      </span>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <div className="cress-value-comment">
                        <Tooltip
                          title={progressData.effortComments || ""}
                          arrow
                          placement="top"
                        >
                          <Typography
                            variant="body2"
                            style={{
                              whiteSpace: "pre-wrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100%",
                              cursor: progressData.effortComments
                                ? "pointer"
                                : "default",
                            }}
                          >
                            {getTruncatedText(progressData.effortComments)}
                          </Typography>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                  <tr key={4}>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <Typography variant="body2" color="textPrimary">
                        S - Schedule
                      </Typography>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        textAlign: "left",
                        height: "50px",
                      }}
                    >
                      <span className="cress-value-input">
                        {progressData.schedule ? progressData.schedule : "-"}
                      </span>
                      <span
                        className={progressData.schedule ? "unit" : "unit ms-1"}
                      >
                        (%)
                      </span>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <div className="cress-value-comment">
                        <Tooltip
                          title={progressData.scheduleComments || ""}
                          arrow
                          placement="top"
                        >
                          <Typography
                            variant="body2"
                            style={{
                              whiteSpace: "pre-wrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100%",
                              cursor: progressData.scheduleComments
                                ? "pointer"
                                : "default",
                            }}
                          >
                            {getTruncatedText(progressData.scheduleComments)}
                          </Typography>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                  <tr key={5}>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <Typography variant="body2" color="textPrimary">
                        S - Scope
                      </Typography>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        textAlign: "left",
                        height: "50px",
                      }}
                    >
                      <span className="cress-value-input">
                        {progressData.scope ? progressData.scope : "-"}
                      </span>
                      <span
                        className={progressData.scope ? "unit" : "unit ms-1"}
                      >
                        (Nos)
                      </span>
                    </td>
                    <td
                      style={{
                        verticalAlign: "middle",
                        padding: "12px 8px",
                        height: "50px",
                      }}
                    >
                      <div className="cress-value-comment">
                        <Tooltip
                          title={progressData.scopeComments || ""}
                          arrow
                          placement="top"
                        >
                          <Typography
                            variant="body2"
                            style={{
                              whiteSpace: "pre-wrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100%",
                              cursor: progressData.scopeComments
                                ? "pointer"
                                : "default",
                            }}
                          >
                            {getTruncatedText(progressData.scopeComments)}
                          </Typography>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td
                    colSpan="3"
                    style={{ textAlign: "center", padding: "20px" }}
                  >
                    Loading...
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>

        <Stack
          sx={{
            margin: "0 0.5rem",
            background: "#E7EDF0",
            padding: "0.5rem 0.8rem",
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontSize: { xs: "0.875rem", sm: "1rem" } }}
          >
            General Remarks and Escalations
          </Typography>
        </Stack>

        <Stack
          spacing={2}
          direction={{ xs: "column", sm: "row" }}
          sx={{ padding: "0 1em", margin: "1em 0" }}
        >
          <Stack sx={{ flexGrow: 1 }}>
            <Typography
              variant="body2"
              sx={{ fontSize: { xs: "0.875rem", sm: "1rem" }, marginBottom: 1 }}
            >
              General Remarks
            </Typography>
            <Box
              sx={{
                border: "1px solid #ccc",
                borderRadius: "0.7em",
                padding: "8px 12px",
                minHeight: "5em",
                backgroundColor: "#fafafa",
              }}
            >
              {renderTextWithTooltip(progressData.generalRemarks)}
            </Box>
          </Stack>
          <Stack sx={{ flexGrow: 1 }}>
            <Typography
              variant="body2"
              sx={{ fontSize: { xs: "0.875rem", sm: "1rem" }, marginBottom: 1 }}
            >
              Escalations
            </Typography>
            <Box
              sx={{
                border: "1px solid #ccc",
                borderRadius: "0.7em",
                padding: "8px 12px",
                minHeight: "5em",
                backgroundColor: "#fafafa",
              }}
            >
              {renderTextWithTooltip(progressData.escalations)}
            </Box>
          </Stack>
        </Stack>

        <Stack
          sx={{
            margin: "0 0.5rem",
            background: "#E7EDF0",
            padding: "0.5rem 0.8rem",
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontSize: { xs: "0.875rem", sm: "1rem" } }}
          >
            Approvers Comment
          </Typography>
        </Stack>

        <Box sx={{ padding: "0 1em", margin: "1rem 0" }}>
          <Typography
            variant="body2"
            sx={{ fontSize: { xs: "0.875rem", sm: "1rem" }, marginBottom: 1 }}
          >
            Rationale
          </Typography>
          <Box
            sx={{
              border: "1px solid #ccc",
              borderRadius: "0.7em",
              padding: "8px 12px",
              minHeight: "5em",
              backgroundColor: "#fafafa",
            }}
          >
            {renderTextWithTooltip(progressData.approverComments)}
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};

export default ProgressDetailsDrawer;
