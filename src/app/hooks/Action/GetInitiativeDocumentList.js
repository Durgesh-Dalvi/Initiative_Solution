import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetInitiativeDocumentList = async (ActionItemId, UserId) => {
  console.log("GetInitiativeDocumentList", ActionItemId);
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  if (!ActionItemId) {
    console.warn("ActionItemId not prst.");
    return;
  }
  try {
    const url = `/api/InitiativeList/GetActionItemDocumentList`;
    const response = await AxiosInstance1.get(url,
      {
        params: { ActionItemId, UserId }
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching initiative document list:", error);
    throw new Error("Failed to fetch initiative document list");
  }
};

export default GetInitiativeDocumentList;
