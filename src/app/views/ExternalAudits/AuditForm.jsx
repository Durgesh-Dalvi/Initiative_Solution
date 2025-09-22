import React, { useState, useEffect, useRef } from "react";
import { Form, Row, Col } from "react-bootstrap";
import InitiativeSelection from "./InitiativeSelection";
import AuditorSelection from "./AuditorSelection";
import { toast } from "react-toastify";
import {
  DatePicker,
  Dropdown,
  IconButton,
  on,
  PrimaryButton,
  TextField,
} from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
// Added by Gauri to pass initiativeID and refresh list on 02 Apr 2025
const AuditForm = ({
  id,
  onRefresh,
  setInitiativeData,
  setChecklistID,
  setRevisionID,
  setSavedChecklistID,
  setShowDrawer,
  viewPermission,
}) => {
  const [auditTypes, setAuditTypes] = useState([]);
  const [checklistOptions, setChecklistOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  // Added By Madhuri.K On 20-Dec-2024
  const [selectedAuditType, setSelectedAuditType] = useState(null);
  // const [selectedAuditType, setSelectedAuditType] = useState("");

  const [title, setTitle] = useState("");
  const [initiative, setInitiative] = useState("");
  const [auditor, setAuditor] = useState("");
  const [auditorN, setAuditorN] = useState("");
  const [plannedStartDate, setPlannedStartDate] = useState("");
  const [plannedEndDate, setPlannedEndDate] = useState("");
  const [actualStartDate, setActualFromDate] = useState("");
  const [actualEndDate, setActualToDate] = useState("");
  const [duration, setDuration] = useState("");
  // const [selectedChecklist, setSelectedChecklist] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [conclusion, setConclusion] = useState("");

  // New state for toggling visibility of auditor and initiative sections
  const [showAuditorSelection, setShowAuditorSelection] = useState(false);
  const [showInitiativeSelection, setShowInitiativeSelection] = useState(false);
  // Added by Gauri to bind Checklist dropdown on 08 Apr 2025
  const [selectedChecklistId, setSelectedChecklistId] = useState(null);
  const [selectedStatusId, setSelectedStatusId] = useState(null);

  // Added by Gauri for Role Access on 24 Apr 2025
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const auditorInputRef = useRef(null);
  const initiativeInputRef = useRef(null);

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const initiativesID = id;

  const onDropdownChange = (event, option) => {
    setSelectedAuditType(option ? option.text : null);
  };

  const isEditMode = id !== null && id !== 0;

  // Modified by Gauri to format dates on payload on 11 Apr 2025
  const formatDate = (date) => {
    if (!date) return null;

    // Convert to Date object if it's a string
    const dateObj = date instanceof Date ? date : new Date(date);

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      console.error("Invalid date:", date);
      return null;
    }

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}T00:00:00`;
  };

  const handleSelectAuditors = (auditors) => {
    setAuditor(auditors.map((auditor) => auditor.userName).join(", "));
    setAuditorN(auditors.map((auditor) => auditor.employeeID).join(","));

    //  Store entire list in session storage
    sessionStorage.setItem("selectedAuditors", JSON.stringify(auditors));
  };

  // commented By Madhuri.K on 11-03-2025

  const handleSelectInitiative = (initiative) => {
    console.log("Selected Initiative:", initiative);
    setInitiative({
      title: initiative.initiativeTitle,
      id: initiative.initiativeID,
    });
  };

  const fetchOptions = async (fieldName, setState) => {
    try {
      const response = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?IdeaId=${initiativesID}&userID=${employeeId}&FieldName=${fieldName}`
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
        //   }
        // }
      );
      const data = response.data;
      setState(
        data.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const fetchInitiatives = async () => {
    try {
      const response = await AxiosInstance1.get(
        `/api/ExternalAudit/GetExternalAuditDetails?AuditID=${id}`
        // {
        //   method: "GET",
        //   headers: { Authorization: `Bearer ${sessionStorage.getItem("access_token")}` }
        // }
      );

      const data = response.data;
      console.log("GetExternalAuditDetails API Response:", data);

      if (data && data.data) {
        const auditDetail = data.data.listExternalAuditDetailsEntity?.[0];
        // Added by Gauri to pass initiativeID on 02 Apr 2025
        setInitiativeData(auditDetail.initiativeID);

        if (auditDetail) {
          // Extract IDs and Names separately
          const selectedIDs = auditDetail.auditors?.split(",") || [];
          const selectedNames = auditDetail.auditorslist?.split(",") || [];

          // Added by Gauri to bind checklistID on 08 Apr 2025
          if (auditDetail.checklistID != null) {
            // handles both null and undefined
            const checklistIDAsString = `${auditDetail.checklistID}`;
            setSelectedChecklistId(checklistIDAsString);
            setChecklistID?.(Number(auditDetail.checklistID));
          }

          // Added by Gauri to bind statusID on 08 Apr 2025
          if (auditDetail.status != null) {
            const StatusString = `${auditDetail.status}`;
            setSelectedStatusId(StatusString);
            setSelectedStatus?.(Number(auditDetail.status));
          }

          // Combine ID and Name into an array of objects
          const selectedAuditors = selectedIDs.map((id, index) => ({
            employeeID: id.trim(), // ID
            userName: selectedNames[index]?.trim() || "", // Name
          }));

          //  Display only names in the form field
          setAuditor(
            selectedAuditors.map((auditor) => auditor.userName).join(", ")
          );

          //  Store IDs separately for API submission
          setAuditorN(
            selectedAuditors.map((auditor) => auditor.employeeID).join(",")
          );

          //  Store the entire auditor list in sessionStorage for pre-selection
          sessionStorage.setItem(
            "selectedAuditors",
            JSON.stringify(selectedAuditors)
          );
        }

        //  Set the rest of the audit details
        setTitle(auditDetail.title);
        setInitiative({
          title: auditDetail.initiative,
          id: auditDetail.initiativeID,
        });
        setSelectedAuditType(auditDetail.auditType);

        setPlannedStartDate(
          auditDetail.plannedStartDate
            ? new Date(auditDetail.plannedStartDate)
            : null
        );
        setPlannedEndDate(
          auditDetail.plannedEndDate
            ? new Date(auditDetail.plannedEndDate)
            : null
        );
        setActualFromDate(
          auditDetail.actualStartDate
            ? new Date(auditDetail.actualStartDate)
            : null
        );
        setActualToDate(
          auditDetail.actualEndDate ? new Date(auditDetail.actualEndDate) : null
        );
        setDuration(auditDetail.duration);
        setNotes(auditDetail.notes);
        setConclusion(auditDetail.conclusion);
        // setSelectedChecklist(auditDetail.checklistID);
        // setSelectedChecklistId(auditDetail.checklistID);
        // setSelectedStatus(auditDetail.statusName);
        setSelectedStatus(auditDetail.status);
        setChecklistID(auditDetail.checklistID); // Added by Gauri to pass checklistID on 02 Apr 2025
        setSavedChecklistID?.(auditDetail.checklistID); // Added by Gauri to pass checklistID when data is not saved on 10 Apr 2025
        setRevisionID(auditDetail.checkListRevisionID); // Added by Gauri to pass RevisionID on 07 Apr 2025
      }
    } catch (error) {
      console.error("Error fetching initiatives data:", error);
    }
  };

  // Added by Gauri to get checklistID on 08 Apr 2025
  // useEffect(() => {
  //   // Check if the selectedChecklistId and setSelectedStatusId exists in options
  //   if (checklistOptions.length > 0 && selectedChecklistId) {
  //     const matchingOption = checklistOptions.find(
  //       option => Number(option.key) === Number(selectedChecklistId)
  //     );
  //   }
  //   if (statusOptions.length > 0 && setSelectedStatusId) {
  //     const matchingOption = statusOptions.find(
  //       option => Number(option.key) === Number(setSelectedStatusId)
  //     );
  //   }
  // }, [checklistOptions, selectedChecklistId, statusOptions, setSelectedStatusId]);

  useEffect(() => {
    const storedAuditors = sessionStorage.getItem("selectedAuditors");
    if (storedAuditors) {
      const selectedAuditors = JSON.parse(storedAuditors);
      setAuditor(
        selectedAuditors.map((auditor) => auditor.userName).join(", ")
      );
      setAuditorN(
        selectedAuditors.map((auditor) => auditor.employeeID).join(",")
      );
    }
  }, [id]);

  useEffect(() => {
    fetchOptions("audittype", setAuditTypes);
    fetchOptions("AuditChecklist", setChecklistOptions);
    fetchOptions("ExternalAuditstatus", setStatusOptions);
    fetchInitiatives();
  }, [initiativesID, employeeId]);
  // Fetch list data when component loads

  // useEffect(() => {
  //   fetchInitiatives();
  // }, []);
  useEffect(() => {
    if (id) {
      fetchInitiatives();
    }
  }, [id]);

  useEffect(() => {
    console.log("Current Auditor Name:", auditor);
    console.log("Current Auditor ID:", auditorN);
  }, [auditor, auditorN]);

  // const handleDateSelect = (setter) => (date) => {
  //   console.log("Selected Date:", date);
  //   setter(date ? formatDate(date) : "");
  // };

  // Modified by Gauri to format dates on payload on 11 Apr 2025
  const handleDateSelect = (setter) => (date) => {
    console.log("Selected Date:", date);
    if (date) {
      // Directly set the Date object in state
      setter(date);
    } else {
      setter(null);
    }
  };

  const handleSubmit = async (e) => {
    // Added by Gauri for Role Access on 24 Apr 2025
    e.preventDefault();

    const isEditMode = id !== null && id !== 0;
    // if ((isEditMode && !canEdit) || (!isEditMode && !canAdd)) {
    //   return; // silently block
    // }

    if (!selectedAuditType) {
      toast.error("Audit Type should not be left blank");
      return;
    }
    if (!title) {
      toast.error("Title should not be left blank");
      return;
    }
    if (!initiative) {
      toast.error("Initiative should not be left blank");
      return;
    }
    if (!auditor || auditor.length === 0) {
      toast.error("Auditor should not be left blank");
      return;
    }
    if (!plannedStartDate) {
      toast.error("Planned Start Date should not be left blank");
      return;
    }
    if (!plannedEndDate) {
      toast.error("Planned End Date should not be left blank");
      return;
    }
    if (
      actualStartDate &&
      actualEndDate &&
      new Date(actualStartDate) > new Date(actualEndDate)
    ) {
      toast.error(
        "Actual Start Date should not be greater than Actual End Date"
      );
      return;
    }
    if (
      plannedStartDate &&
      plannedEndDate &&
      new Date(plannedStartDate) > new Date(plannedEndDate)
    ) {
      toast.error(
        "Planned Start Date should not be greater than Planned End Date"
      );
      return;
    }
    const payload = {
      auditID: id || 0,
      auditors: auditorN ? auditorN.toString() : "",
      auditTypeID:
        auditTypes.find((type) => type.text === selectedAuditType)?.key || 0,
      title: title?.trim() || "",
      initiativeID: initiative?.id || 0,
      // plannedStartDate: plannedStartDate || null,
      // plannedEndDate: plannedEndDate || null,
      // actualStartDate: actualStartDate || null,
      // actualEndDate: actualEndDate || null,

      // Modified by Gauri to format dates on payload on 11 Apr 2025
      plannedStartDate: formatDate(plannedStartDate),
      plannedEndDate: formatDate(plannedEndDate),
      actualStartDate: formatDate(actualStartDate),
      actualEndDate: formatDate(actualEndDate),

      duration: duration ? parseInt(duration) : 0,
      checklistID: selectedChecklistId,
      // Added by Gauri to pass status on payload on 11 Apr 2025
      status: selectedStatusId,
      notes: notes?.trim() || "",
      conclusion: conclusion?.trim() || "",
      userID: employeeId || 0,
    };

    // const isEditMode = id !== null && id !== 0;
    const apiEndpoint = isEditMode
      ? `/api/ExternalAudit/UpdExternalAuditPost`
      : `/api/ExternalAudit/PostExternalAuditPost`;

    try {
      const response = await AxiosInstance1.request({
        method: isEditMode ? "PUT" : "POST",
        url: apiEndpoint,
        data: payload,
        headers: {
          "Content-Type": "application/json",
          // Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
        },
        // body: JSON.stringify(payload),
      });

      const responseData = response.data;

      // if (!response.ok) {
      //   throw new Error(responseData.message || "Failed to save audit");
      // }

      toast.success(
        isEditMode ? "Audit updated successfully!" : "Audit saved successfully!"
      );
      setSavedChecklistID?.(Number(selectedChecklistId)); // Added by Gauri to pass checklistID when saved data on 10 Apr 2025
      setChecklistID?.(Number(selectedChecklistId)); // Added by Gauri to refresh list on 10 Apr 2025
      fetchInitiatives();

      // Commented by Gauri to fix refresh drawer tabs issue on 10 Apr 2025
      // if (onRefresh) {
      //   console.log("Calling Refresh...");
      //   setTimeout(() => {
      //     onRefresh();
      //   }, 1000);
      // }
      if (onRefresh) {
        setTimeout(() => {
          onRefresh();
        }, 500); // 500ms delay is often enough
      }

      // Added by Gauri to close drawer when it is add view on 15 Apr 2025
      if (!isEditMode) {
        setShowDrawer(false);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error(error.message || "An error occurred while saving.");
    }
  };

  const inputStyle = {
    width: "100%",
    border: "1px solid #ced4da",

    color: "#495057",
  };

  const placeholderStyle = {
    color: "#6c757d",
  };

  return (
    <div className="audit-form" style={{ width: "100%" }}>
      {!showInitiativeSelection && !showAuditorSelection && (
        <Form onSubmit={handleSubmit} style={{ width: "100%" }}>
          <Row className="">
            <Col className="text-end">
              {/* Added by Gauri for Role Access on 25 Apr 2025 */}
              {((isEditMode && canEdit) || (!isEditMode && canAdd)) && (
                <PrimaryButton
                  variant="primary"
                  type="submit"
                  // style={{ width: "auto" }}
                >
                  Save
                </PrimaryButton>
              )}
            </Col>
          </Row>
          <div className="col-sm-12 text-end required">
            <label className="IM_label ">
              (<font color="red">*</font> Mandatory)
            </label>
          </div>
          <Row className="mb-2">
            <Col md={4}>
              <Form.Group controlId="auditType">
                <Form.Label className="required">Audit Type</Form.Label>
                <Dropdown
                  placeholder="Select Audit Type"
                  options={auditTypes}
                  selectedKey={
                    selectedAuditType
                      ? auditTypes.find((t) => t.text === selectedAuditType)
                          ?.key
                      : undefined
                  }
                  onChange={onDropdownChange}
                  styles={{
                    root: { width: "100%" },
                    dropdown: { width: "100%" },
                  }}
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="title">
                <Form.Label className="required">Title</Form.Label>

                <TextField
                  value={title}
                  onChange={(event, newValue) => setTitle(newValue)}
                  placeholder="Enter title"
                  styles={{ fieldGroup: { ...inputStyle } }}
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="initiative">
                <Form.Label className="required">Initiative</Form.Label>
                <div style={{ position: "relative" }}>
                  {/* commented By Madhuri.K on 11-03-2025 */}
                  {/* <TextField value={initiative} */}
                  <TextField
                    value={initiative?.title || ""}
                    onChange={(event, newValue) => setInitiative(newValue)}
                    placeholder="Select Initiative"
                    disabled
                    styles={{ fieldGroup: { paddingRight: "40px" } }}
                  />
                  <IconButton
                    iconProps={{ iconName: "Link" }}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      setShowInitiativeSelection(!showInitiativeSelection)
                    }
                    ariaLabel="Select Auditor"
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-2">
            <Col md={4}>
              <Form.Group controlId="auditor">
                <Form.Label className="required">Auditor</Form.Label>

                <div style={{ position: "relative" }}>
                  <TextField
                    value={auditor || "Select Auditor"} // Show placeholder text if empty
                    onChange={(e, newValue) => setAuditor(newValue)}
                    placeholder="Select Auditor"
                    disabled
                    styles={{
                      fieldGroup: {
                        paddingRight: "40px",
                      },
                    }}
                    readOnly // Prevent manual editing
                  />

                  <IconButton
                    iconProps={{ iconName: "Link" }}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      setShowAuditorSelection(!showAuditorSelection)
                    }
                    ariaLabel="Select Auditor"
                  />
                </div>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="plannedStartDate">
                <Form.Label className="required">Planned Start Date</Form.Label>
                <DatePicker
                  value={plannedStartDate ? new Date(plannedStartDate) : null}
                  onSelectDate={handleDateSelect(setPlannedStartDate)}
                  placeholder="Select Planned Start Date"
                  ariaLabel="Select a planned Start date"
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="plannedEndDate">
                <Form.Label className="required">Planned End Date</Form.Label>
                <DatePicker
                  value={plannedEndDate ? new Date(plannedEndDate) : null}
                  onSelectDate={handleDateSelect(setPlannedEndDate)}
                  placeholder="Select Planned End Date"
                  ariaLabel="Select a planned End date"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-2">
            <Col md={4}>
              <Form.Group controlId="actualStartDate">
                <Form.Label>Actual From Date</Form.Label>
                <DatePicker
                  value={actualStartDate ? new Date(actualStartDate) : null}
                  onSelectDate={handleDateSelect(setActualFromDate)}
                  placeholder="Select Actual From Date"
                  ariaLabel="Select an Actual From date"
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="actualEndDate">
                <Form.Label>Actual To Date</Form.Label>
                <DatePicker
                  value={actualEndDate ? new Date(actualEndDate) : null}
                  onSelectDate={handleDateSelect(setActualToDate)}
                  placeholder="Select Actual To Date"
                  ariaLabel="Select an Actual To date"
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="duration">
                <Form.Label>Duration</Form.Label>
                <TextField
                  value={duration}
                  onChange={(e, newValue) => setDuration(newValue)}
                  placeholder="Enter duration"
                  ariaLabel="Duration"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-2">
            <Col md={4}>
              <Form.Group controlId="checklist">
                <Form.Label>Checklist</Form.Label>
                <Dropdown
                  placeholder="Select a checklist"
                  options={checklistOptions}
                  selectedKey={selectedChecklistId} // This should now match the string format in options
                  onChange={(event, option) => {
                    console.log("Selected checklist ID:", option.key);
                    setSelectedChecklistId(option.key); // Store as string to match options format

                    // Pass as number to parent component if needed
                    if (setChecklistID) {
                      setChecklistID(Number(option.key));
                    }
                  }}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group controlId="status">
                <Form.Label>Status</Form.Label>
                {/* <Dropdown
                  placeholder="Select Status"
                  selectedKey={selectedStatus} // Store the key directly
                  onChange={(event, option) => setSelectedStatus(option ? option.key : null)}
                  options={statusOptions}
                /> */}
                {/* Added by Gauri to modify the status on edit view on 11 Apr 2025 */}
                <Dropdown
                  placeholder="Select Status"
                  selectedKey={selectedStatusId} // Store the key directly
                  onChange={(event, option) =>
                    setSelectedStatusId(option ? option.key : null)
                  }
                  options={statusOptions}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-2">
            <Col md={6}>
              <Form.Group controlId="notes">
                <Form.Label>Notes</Form.Label>
                <TextField
                  multiline
                  rows={3}
                  value={notes}
                  onChange={(e, newValue) => setNotes(newValue)}
                  placeholder="Enter notes"
                  styles={{
                    fieldGroup: { ...inputStyle },
                  }}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="conclusion">
                <Form.Label>Conclusion</Form.Label>
                <TextField
                  multiline
                  rows={3}
                  value={conclusion}
                  onChange={(e, newValue) => setConclusion(newValue)}
                  placeholder="Enter conclusion"
                  styles={{
                    fieldGroup: { ...inputStyle },
                  }}
                />
              </Form.Group>
            </Col>
          </Row>
        </Form>
      )}

      {showInitiativeSelection && (
        <InitiativeSelection
          onClose={() => setShowInitiativeSelection(false)}
          onSelectInitiative={handleSelectInitiative}
        />
      )}
      {showAuditorSelection && (
        // <AuditorSelection
        //   // auditor={auditor}
        //   // selectedAuditorIds={auditorN ? auditorN.split(",") : []} // Pass array of selected IDs
        //   auditor={auditor}
        //   selectedAuditors={auditorN ? auditorN.split(",").map(id => ({ employeeID: id })) : []}
        //   onClose={() => setShowAuditorSelection(false)}
        //   onSelectAuditors={handleSelectAuditors}
        //   initiativesID={id}
        //   employeeId={employeeId}
        // />
        <AuditorSelection
          auditor={auditor}
          selectedAuditors={
            JSON.parse(sessionStorage.getItem("selectedAuditors")) || []
          }
          onClose={() => setShowAuditorSelection(false)}
          onSelectAuditors={handleSelectAuditors}
          initiativesID={id}
          employeeId={employeeId}
        />
      )}
    </div>
  );
};

export default AuditForm;
