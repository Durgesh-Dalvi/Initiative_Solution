import React, { useState, useEffect } from "react";
import ChecklistTableExtAudit from "./ChecklistTableExtAudit";
// GetCheckListResponse
import GetCheckListResponse from "app/hooks/ExternalAudit/GetCheckListResponse";

const PrioritizationCheckListExtAudit = ({
  id,
  checklistID,
  initiativeID,
  RevisionID,
  setRefresh,
  refresh,
}) => {

  // const [selectedCheckList, setSelectedCheckList] = useState(null); // Store selected checklist data
  const [checkListResponse, setCheckListResponse] = useState(null);

  const [selectedCheckListResponseId, setSelectedCheckListResponseId] = useState(null); // Store selected checklist data
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const [checkListID1, setCheckListID1] = useState("");

  const employeeId = userdata?.employeeId;
  const IdeaID = initiativeID;
  const AuditID = id;

  const fetchCheckListResponseData = async () => {
    try {
      const CheckListResponse = await GetCheckListResponse(
        IdeaID, checklistID, RevisionID, employeeId, AuditID
      );
      // setCheckListResponse(CheckListResponse?.data?.listExternalAuditChecklistResponsesEntity[0]);
      setCheckListResponse(CheckListResponse);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    if (checklistID) {
      fetchCheckListResponseData();
    }
  }, [checklistID]);  

  console.log("checkListResponse", checkListResponse);

  return (
    <div style={{ width: "100%", padding: 10 }}>
      {/* Added CheckListResponseId as UniqueID, checkListID and stageID as priorChecklistID by Gauri on 08 Feb 2025 */}
      {checklistID && (
        <ChecklistTableExtAudit
          checkListID={checklistID}
          checkListID1={checkListID1}
          checkListResponse={checkListResponse}
          initiativeID={initiativeID}
          UniqueID={selectedCheckListResponseId}
          setRefresh={setRefresh}
          refresh={refresh}
          stageID={id}
          RevisionID={RevisionID}
          fetchCheckListResponseData={fetchCheckListResponseData}
        />
      )}
    </div>
  );
};

export default PrioritizationCheckListExtAudit;
