import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";
const GetCheckListResponse = async (IdeaID, checklistID, RevisionID, UserID, StageID) => {
  console.log("GetInitiativeActioItems", IdeaID, userID);
  const accessToken = sessionStorage.getItem("access_token");

  try {
    const response = await AxiosInstance1.get(
      `/api/InitiativeDetail/GetCheckListResponse`,
      {
        params: { IdeaID, checklistID, RevisionID, UserID, StageID }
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
