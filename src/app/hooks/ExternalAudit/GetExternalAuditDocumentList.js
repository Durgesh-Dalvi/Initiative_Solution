import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetExternalAuditDocumentList = async (UniqueID, UserId) => {
  console.log("GetExternalAuditDocumentList", UniqueID);
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  if (!UniqueID) {
    console.warn("UniqueID not prst.");
    return;
  }
  try {
    const response = await AxiosInstance1.get(
      `/api/ExternalAudit/GetExternalAuditDocumentList`,
      {
        params: { UniqueID, UserId }
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching initiative document list:", error);
    throw new Error("Failed to fetch initiative document list");
  }
};

export default GetExternalAuditDocumentList;
