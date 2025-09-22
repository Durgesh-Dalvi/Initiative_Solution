import React, { useEffect, useState } from "react";
import {
  Box,
  Drawer,
  Tooltip,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import { IconButton } from "@fluentui/react";
import CloseIcon from "@mui/icons-material/Close";
import { Table } from "react-bootstrap";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";

const ViewMilestoneDetailsDrawer = ({
  open,
  onClose,
  initiativesID,
  InitiativeTitle,
  projMilestoneId,
  setRefresh,
}) => {
  const [milestoneData, setMilestoneData] = useState([]);
  const [milestoneDetails, setMilestoneDetails] = useState([]);
  const [milestonResorsDetails, setMilestonResorsDetails] = useState([]);
  const [milestoneTasksDetails, setMilestoneTasksDetails] = useState([]);

  // Add new state to control drawer visibility
  const [shouldShowDrawer, setShouldShowDrawer] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchMilestoneDetails = async () => {
    try {
      setIsLoading(true);
      const url = `/api/InitiativeTracking/GetInitiativeMilestoneDetails?MilestoneID=${projMilestoneId}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        onClose();
        return false;
      }

      // const data = await response.json();
      const data = response.data;
      console.log("API Response Data:", data);
      setMilestoneData(data.data?.initiativesproject);
      setMilestoneDetails(
        data.data?.initiativesproject?.Milestonedetails?.[0] || {}
      );
      setMilestonResorsDetails(
        data.data?.initiativesproject?.MilestonResors || []
      );
      setMilestoneTasksDetails(
        data.data?.initiativesproject?.MilestoneTasks || []
      );
      console.log("milestoneData API Response Data:", milestoneData);
      setShouldShowDrawer(true);
      return true;
    } catch (error) {
      // Don't show drawer on error
      setShouldShowDrawer(false);
      onClose(); // Close the drawer immediately

      if (error.response?.data?.message?.includes("Database")) {
        console.error(
          "Database connection error:",
          error.response?.data?.message
        );
        toast.error(error.response?.data?.message);
      } else if (error.message?.includes("timeout")) {
        toast.error(error.message);
      } else {
        toast.error("Failed to load project details");
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open && projMilestoneId) {
      setShouldShowDrawer(false); // Reset drawer visibility
      fetchMilestoneDetails();
    } else {
      setShouldShowDrawer(false);
    }
  }, [open, projMilestoneId]);

  const handleClose = () => {
    setShouldShowDrawer(false);
    onClose();
  };

  console.log("Updated InitiativeTitle:", InitiativeTitle);

  useEffect(() => {
    console.log("Updated milestoneData:", milestoneData);
  }, [milestoneData]);

  // const milestoneData = {
  //   project: 'XSEL 2323',
  //   milestoneName: 'ABCD1234',
  //   startDate: '04/08/2025',
  //   endDate: '04/08/2025',
  //   actualStartDate: '',
  //   actualEndDate: '',
  //   milestoneDetails: 'string',
  //   billAmount: '',
  //   invoicePrinted: 'Yes',
  //   readyForBilling: 'Yes',
  //   analysisApplicable: 'Yes',
  //   analysisStatus: 'string',
  //   invoiceNo: 'string',
  //   milestoneStatus: 'string',
  //   baselineStartDate: '04/08/2025',
  //   baselineEndDate: '04/08/2025'
  // };

  return (
    <div>
      {/* Drawer */}
      <Drawer
        anchor="right"
        open={open && shouldShowDrawer}
        onClose={handleClose}
        sx={{
          "& .MuiDrawer-paper": {
            width: "80vw", // Set the width of the drawer paper
            boxSizing: "border-box", // Ensure padding is included in width calculation
          },
        }}
      >
        <Box p={3} width="100%">
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">View Milestone Details</Typography>
              <IconButton onClick={handleClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          <div className="DetailsSection my-3">
            <div className="row">
              <div className="details-main-sec d-flex">
                {/* Left Column */}
                <div className="d-sec1 px-4">
                  <table className="table details-table1 mb-0">
                    <tbody>
                      <tr>
                        <td>Project:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.projectName || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Milestone Name:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.mileStone || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Start Date:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.plannedCompletionDate
                            ? new Date(
                                milestoneDetails.plannedCompletionDate
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Actual Start Date:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.actualStartDate
                            ? new Date(
                                milestoneDetails.actualStartDate
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                      <tr>
                        {/* prameter is changed By Madhuri.K on 17-06-2025 */}
                        <td>Milestone Details:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.comments || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Bill Amount ($):</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.billAmount || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Ready for Billing:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.isReadyForBilling === true
                            ? "Yes"
                            : "No" || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Analysis Applicable:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.analysisApplicable === true
                            ? "Yes"
                            : "No" || "N/A"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Vertical line */}
                <div className="vertical-line"></div>

                {/* Right Column */}
                <div className="d-sec2 px-4">
                  <table className="table details-table2 mb-0">
                    <tbody>
                      <tr>
                        <td>Invoice Printed:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.invoicePrintedOrNot === true
                            ? "Yes"
                            : "No" || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Analysis Status:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.analysisStatus || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>End Date:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.actualCompletionDate
                            ? new Date(
                                milestoneDetails.actualCompletionDate
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Actual End Date:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.actualEndDate
                            ? new Date(
                                milestoneDetails.actualEndDate
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Invoice No:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.invoiceNo || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Milestone Status:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.milestoneStatus || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Baseline Start Date:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.baselineStart
                            ? new Date(
                                milestoneDetails.baselineStart
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Baseline End Date:</td>
                        <td className="font-weight-600">
                          {milestoneDetails?.baselineEnd
                            ? new Date(
                                milestoneDetails.baselineEnd
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Related Data</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {/* Commented By Madhuri.K on 17-06-2025 */}
              {/* <Accordion defaultExpanded> */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography>Resources</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Table striped bordered hover size="sm" responsive>
                    <thead>
                      <tr>
                        <th>Resource</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Work (H:M)</th>
                        <th>Actual Work (H:M)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(milestonResorsDetails ?? []).length === 0 ? (
                        <tr className="text-center">
                          <td colSpan={5}>
                            There are no items to show in this view.
                          </td>
                        </tr>
                      ) : (
                        (milestonResorsDetails ?? []).map((row, index) => (
                          <tr key={index}>
                            <td> {row.resource || "NA"} </td>
                            <td>
                              {" "}
                              {row.startDate
                                ? new Date(row.startDate).toLocaleDateString(
                                    "en-GB"
                                  )
                                : "N/A"}
                            </td>
                            <td>
                              {" "}
                              {row.endDate
                                ? new Date(row.endDate).toLocaleDateString(
                                    "en-GB"
                                  )
                                : "N/A"}
                            </td>
                            <td> {row.work || "NA"} </td>
                            <td> {row.actualWork || "NA"} </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography>Planned and Completed Tasks</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Table striped bordered hover size="sm" responsive>
                    <thead>
                      <tr>
                        <th>Tasks</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {milestoneTasksDetails.length === 0 ? (
                        <tr className="text-center">
                          <td colSpan={2}>
                            There are no items to show in this view.
                          </td>
                        </tr>
                      ) : (
                        milestoneTasksDetails.map((row, index) => (
                          <tr key={index}>
                            <td>{row.tasks || "NA"}</td>
                            <td>{row.total}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </AccordionDetails>
              </Accordion>
            </AccordionDetails>
          </Accordion>
        </Box>
      </Drawer>
    </div>
  );
};
export default ViewMilestoneDetailsDrawer;
