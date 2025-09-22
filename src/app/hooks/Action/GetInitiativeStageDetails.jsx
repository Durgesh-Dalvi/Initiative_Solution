import axios from "axios";
import { handleUnauthorizedResponse } from "../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";
// Update the function to accept parameters dynamically
const GetInitiativeStageDetails = async (IdeaId) => {
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;

  try {
    const url = `/api/InitiativeList/GetInitiativeStageDetails`;
    const response = await AxiosInstance1.get(url,
      {
        params: {
          IdeaID: 1
        }
      }
    );
    handleUnauthorizedResponse(response);
    console.log("API response data:", response.data.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching initiative detail:", error);
    throw new Error("Failed to fetch initiative detail");
  }
};

export default GetInitiativeStageDetails;
