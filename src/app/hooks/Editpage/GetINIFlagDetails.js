import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";
const GetINIFlagDetails = async (IdeaId) => {
  console.log("GetInitiativeActioItems", IdeaId);
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
  try {
    const response = await AxiosInstance1.get(
      `/api/InitiativeDetail/GetINIFlagDetails`,
      {
        params: { IdeaId, userID }
      }
    );
    handleUnauthorizedResponse(response);
    return response.data;
  } catch (error) {
    console.error("Error fetching initiative detail:", error);
    throw new Error("Failed to fetch initiative detail");
  }
};

export default GetINIFlagDetails;
