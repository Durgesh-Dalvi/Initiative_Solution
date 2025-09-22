import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";
// Added by Gauri to get Checklist Response from API on 07 Apr 2025
const GetCheckListResponse = async (IdeaID, checklistID, RevisionID, UserID, AuditID) => {
  console.log("GetCheckListResponse Hook", IdeaID, checklistID, RevisionID, UserID, AuditID);
  const accessToken = sessionStorage.getItem("access_token");

  try {
    const response = await AxiosInstance1.get(
      `/api/ExternalAudit/GetExternalAuditCheckListResponse`,
      {
        params: { IdeaID, checklistID, RevisionID, UserID, AuditID }
      }
    );
    handleUnauthorizedResponse(response);
    return response.data;
  } catch (error) {
    console.error("Error fetching initiative detail:", error);
    throw new Error("Failed to fetch initiative detail");
  }
};

export default GetCheckListResponse;
