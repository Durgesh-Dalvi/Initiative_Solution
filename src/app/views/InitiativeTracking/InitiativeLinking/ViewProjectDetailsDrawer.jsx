import React, { useEffect, useState } from "react";
import {
  Box,
  Checkbox,
  Drawer,
  Grid,
  Tooltip,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  IconButton,
  PrimaryButton,
  Dialog,
  DialogType,
  DialogFooter,
} from "@fluentui/react";
import CloseIcon from "@mui/icons-material/Close";
import { Table } from "react-bootstrap";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";

const ViewProjectDetailsDrawer = ({
  open,
  onClose,
  initiativesID,
  InitiativeTitle,
  projMilestoneId,
  setRefresh,
}) => {
  console.log(
    "ViewProjectDetailsDrawer Rendered with projectId:",
    projMilestoneId
  );

  const [projectData, setProjectData] = useState([]);
  const [projectDetails, setProjectDetails] = useState([]);
  const [milestoneDetails, setMilestoneDetails] = useState([]);
  const [moduleDetails, setModuleDetails] = useState([]);
  const [openIssuesDetails, setOpenIssuesDetails] = useState([]);
  const [phaseDetails, setPhaseDetails] = useState([]);
  const [projectResorsDetails, setProjectResorsDetails] = useState([]);
  const [projectTasksDetails, setProjectTasksDetails] = useState([]);
  const [subProjectDetails, setSubProjectDetails] = useState([]);
  const [taskDetails, setTaskDetails] = useState([]);
  
  // Add new state to control drawer visibility
  const [shouldShowDrawer, setShouldShowDrawer] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchProjectDetails = async () => {
    try {
      setIsLoading(true);
      const url = `/api/InitiativeTracking/GetInitiativeProjectDetails?ProjectID=${projMilestoneId}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        onClose(); // Close the drawer
        return false;
      }

      const data = response.data;
      console.log("API Response Data:", data);
      const projectList = data.data?.initiativesproject;
      setProjectData(projectList || []);
      setProjectDetails(projectList?.IniProjectDetails[0] || {});
      setMilestoneDetails(
        data.data?.initiativesproject?.MilestoneDetailsForProject
      );
      setModuleDetails(data.data?.initiativesproject?.ModuleDetailsForProject);
      setOpenIssuesDetails(data.data?.initiativesproject?.OpenIssuesForProject);
      setPhaseDetails(data.data?.initiativesproject?.PhaseDetailsForProject);
      setProjectResorsDetails(data.data?.initiativesproject?.ProjectResors);
      setProjectTasksDetails(data.data?.initiativesproject?.ProjectTasks);
      setSubProjectDetails(
        data.data?.initiativesproject?.SubProjectDetailsForProject
      );
      setTaskDetails(data.data?.initiativesproject?.TaskDetails);
      console.log("projectData API Response Data:", projectData);
      console.log("projectDetails API Response Data:", projectDetails);
      
      // Only show drawer after successful API call
      setShouldShowDrawer(true);
      return true;
    } catch (error) {
      // Don't show drawer on error
      setShouldShowDrawer(false);
      onClose(); // Close the drawer immediately
      
      if (error.response?.data?.message?.includes("Database")) {
        console.error("Database connection error:", error.response?.data?.message);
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
      fetchProjectDetails();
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
    console.log("Updated projectData:", projectData);
    console.log("projectDetails updated:", projectDetails);
  }, [projectData]);

  const sections = [
    "Active Resources",
    "Phase Details",
    "Module Details",
    "Sub Project Details",
    "Milestone Details",
    "Planned and Completed Tasks",
    "Open Issues for Projects",
    "Task List",
  ];

  return (
    <div>
      {/* Drawer - only show when shouldShowDrawer is true */}
      <Drawer
        anchor="right"
        open={open && shouldShowDrawer}
        onClose={handleClose}
        sx={{
          "& .MuiDrawer-paper": {
            width: "80vw",
            boxSizing: "border-box",
          },
        }}
      >
        <Box p={3} width="100%">
          {/* Details Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">View Project Details</Typography>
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
                <div className="d-sec1 px-4">
                  <table className="table details-table1 mb-0">
                    <tbody>
                      <tr>
                        <td>Abbreviated Name:</td>
                        <td className="font-weight-600">
                          {projectDetails?.shortJobTitle || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Project Name:</td>
                        <td className="font-weight-600">
                          {projectDetails?.projectName || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Description:</td>
                        <td className="font-weight-600">
                          {projectDetails?.description || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Billable:</td>
                        <td className="font-weight-600">
                          {projectDetails?.billable ? "Yes" : "No"}
                        </td>
                      </tr>
                      <tr>
                        <td>Start Date:</td>
                        <td className="font-weight-600">
                          {projectDetails?.expectedStartDate
                            ? new Date(
                                projectDetails.expectedStartDate
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Work (hrs):</td>
                        <td className="font-weight-600">
                          {projectDetails?.estimatedEfforts || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Project Value:</td>
                        <td className="font-weight-600">
                          {projectDetails?.contractValue || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Practice:</td>
                        <td className="font-weight-600">
                          {projectDetails?.projectType || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Project Group:</td>
                        <td className="font-weight-600">
                          {projectDetails?.projectGroupName || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Vendor:</td>
                        <td className="font-weight-600">
                          {projectDetails?.vendorName || "-"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="vertical-line"></div>

                <div className="d-sec2 px-4">
                  <table className="table details-table2 mb-0">
                    <tbody>
                      <tr>
                        <td>Project Code:</td>
                        <td className="font-weight-600">
                          {projectDetails?.projectCode || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Status:</td>
                        <td className="font-weight-600">
                          {projectDetails?.projectStatusName || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Currency:</td>
                        <td className="font-weight-600">
                          {projectDetails?.currencyCode || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Customer:</td>
                        <td className="font-weight-600">
                          {projectDetails?.customerName || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>End Date:</td>
                        <td className="font-weight-600">
                          {projectDetails?.expectedEndDate
                            ? new Date(
                                projectDetails.expectedEndDate
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td>Duration (Days):</td>
                        <td className="font-weight-600">
                          {projectDetails?.expectedDuration || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Business Group:</td>
                        <td className="font-weight-600">
                          {projectDetails?.businessGroup || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Organization Unit:</td>
                        <td className="font-weight-600">
                          {projectDetails?.location || "NA"}
                        </td>
                      </tr>
                      <tr>
                        <td>Commercial Details:</td>
                        <td className="font-weight-600">
                          {projectDetails?.contractTypeName || "NA"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="RelatedDataSection">
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Related Data</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {sections.map((section, index) => (
                  <Accordion key={index}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography>{section}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      {section === "Active Resources" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Resource</th>
                              <th>Start Date</th>
                              <th>End Date</th>
                              <th>Work (Hrs)</th>
                              <th>Actual Work (Hrs)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {projectResorsDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={5}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              projectResorsDetails.map((row, index) => (
                                <tr key={index}>
                                  <td> {row.resource || "NA"} </td>
                                  <td>
                                    {" "}
                                    {row.startDate
                                      ? new Date(
                                          row.startDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td>
                                    {" "}
                                    {row.endDate
                                      ? new Date(
                                          row.endDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td> {row.work || "NA"} </td>
                                  <td> {row.actualWork || "NA"} </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : section === "Phase Details" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Phase</th>
                              <th>Start Date</th>
                              <th>End Date</th>
                              <th>Work (Hrs)</th>
                              <th>Actual Work (Hrs)</th>
                              <th>Work Ratio (%)</th>
                              <th>Planned Tasks</th>
                              <th>Completed Tasks</th>
                              <th>Task Ratio (%)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {phaseDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={9}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              phaseDetails.map((row, index) => (
                                <tr key={index}>
                                  <td> {row.phase || "NA"} </td>
                                  <td>
                                    {row.startDate
                                      ? new Date(
                                          row.startDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td>
                                    {row.endDate
                                      ? new Date(
                                          row.endDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td> {row.work || "NA"} </td>
                                  <td> {row.actualWork || "NA"} </td>
                                  <td> {row.workRatio} </td>
                                  <td> {row.plannedTasks} </td>
                                  <td> {row.completedTasks} </td>
                                  <td> {row.taskRatio} </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : section === "Module Details" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Module</th>
                              <th>Start Date</th>
                              <th>End Date</th>
                              <th>Work (Hrs)</th>
                              <th>Actual Work (Hrs)</th>
                              <th>Work Ratio (%)</th>
                              <th>Planned Tasks</th>
                              <th>Completed Tasks</th>
                              <th>Task Ratio (%)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {moduleDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={9}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              moduleDetails.map((row, index) => (
                                <tr key={index}>
                                  <td> {row.module || "NA"} </td>
                                  <td>
                                    {row.startDate
                                      ? new Date(
                                          row.startDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td>
                                    {row.endDate
                                      ? new Date(
                                          row.endDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td> {row.work || "NA"} </td>
                                  <td> {row.actualWork || "NA"} </td>
                                  <td> {row.workRatio} </td>
                                  <td> {row.plannedTasks} </td>
                                  <td> {row.completedTasks} </td>
                                  <td> {row.taskRatio} </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : section === "Sub Project Details" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Sub-Project</th>
                              <th>Start Date</th>
                              <th>End Date</th>
                              <th>Work (Hrs)</th>
                              <th>Actual Work (Hrs)</th>
                              <th>Work Ratio (%)</th>
                              <th>Planned Tasks</th>
                              <th>Completed Tasks</th>
                              <th>Task Ratio (%)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {subProjectDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={9}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              subProjectDetails.map((row, index) => (
                                <tr key={index}>
                                  <td> {row.subProject || "NA"} </td>
                                  <td>
                                    {row.startDate
                                      ? new Date(
                                          row.startDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td>
                                    {row.endDate
                                      ? new Date(
                                          row.endDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td> {row.work || "NA"} </td>
                                  <td> {row.actualWork || "NA"} </td>
                                  <td> {row.workRatio} </td>
                                  <td> {row.plannedTasks} </td>
                                  <td> {row.completedTasks} </td>
                                  <td> {row.taskRatio} </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : section === "Milestone Details" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Milestone</th>
                              <th>Start Date</th>
                              <th>End Date</th>
                              <th>Work (Hrs)</th>
                              <th>Actual Work (Hrs)</th>
                              <th>Work Ratio (%)</th>
                              <th>Planned Tasks</th>
                              <th>Completed Tasks</th>
                              <th>Task Ratio (%)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {milestoneDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={9}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              milestoneDetails.map((row, index) => (
                                <tr key={index}>
                                  <td> {row.milestone || "NA"} </td>
                                  <td>
                                    {row.startDate
                                      ? new Date(
                                          row.startDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td>
                                    {row.endDate
                                      ? new Date(
                                          row.endDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td> {row.work || "NA"} </td>
                                  <td> {row.actualWork || "NA"} </td>
                                  <td> {row.workRatio || "NA"} </td>
                                  <td> {row.plannedTasks || "NA"} </td>
                                  <td> {row.completedTasks || "NA"} </td>
                                  <td> {row.taskRatio || "NA"} </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : section === "Planned and Completed Tasks" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Tasks</th>
                              <th>Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {projectTasksDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={2}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              projectTasksDetails.map((row, index) => (
                                <tr key={index}>
                                  <td>{row.tasks || "NA"}</td>
                                  <td>{row.total}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : section === "Open Issues for Projects" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Type</th>
                              <th>Count</th>
                            </tr>
                          </thead>
                          <tbody>
                            {openIssuesDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={2}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              openIssuesDetails.map((row, index) => (
                                <tr key={index}>
                                  <td> {row.type || "NA"} </td>
                                  <td> {row.count || "NA"} </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : section === "Task List" ? (
                        <Table striped bordered hover size="sm" responsive>
                          <thead>
                            <tr>
                              <th>Module</th>
                              <th>Task Name</th>
                              <th>Resource Name</th>
                              <th>Start Date</th>
                              <th>End Date</th>
                              <th>Planned Work</th>
                              <th>Actual Work</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {taskDetails.length === 0 ? (
                              <tr className="text-center">
                                <td colSpan={8}>
                                  There are no items to show in this view.
                                </td>
                              </tr>
                            ) : (
                              taskDetails.map((row, index) => (
                                <tr key={index}>
                                  <td> {row.module || "NA"} </td>
                                  <td> {row.taskName || "NA"} </td>
                                  <td> {row.resourceName || "NA"} </td>
                                  <td>
                                    {row.startDate
                                      ? new Date(
                                          row.startDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td>
                                    {row.endDate
                                      ? new Date(
                                          row.endDate
                                        ).toLocaleDateString("en-GB")
                                      : "N/A"}
                                  </td>
                                  <td> {row.plannedWork || "NA"} </td>
                                  <td> {row.actualWork || "NA"} </td>
                                  <td> {row.status || "NA"} </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      ) : (
                        <Table striped bordered hover size="sm" responsive>
                          <tbody>
                            <tr>
                              <td className="text-center">
                                There are no items to show in this view.
                              </td>
                            </tr>
                          </tbody>
                        </Table>
                      )}
                    </AccordionDetails>
                  </Accordion>
                ))}
              </AccordionDetails>
            </Accordion>
          </div>
        </Box>
      </Drawer>
    </div>
  );
};

export default ViewProjectDetailsDrawer;