import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetInitiativesReallocation = async (formValues) => {
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;

  try {
    // Filter out empty fields
    const filteredParams = Object.entries({
      // UserID: employeeId,
      // PageNo: currentPage,
      ApproverID: formValues.currentApprover,
      BGID: formValues.businessGroupId,
      NOI: formValues.natureOfInitiativeId,
      StageID: formValues.stageOfApprovalId,
      title: formValues.initiativeTitle
    }).reduce((acc, [key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        acc[key] = value;
      }
      return acc;
    }, {});

    const url = `/api/InitiativeReallocation/GetInitiativesReallocation`;
    const response = await AxiosInstance1.get(url,
      {
        params: filteredParams,
        
      }
    );

    // handleUnauthorizedResponse(response);
    console.log("API response data:", response.data.data);
    return response.data;
  } catch (error) {
    // if (error.response) {
    //   handleUnauthorizedResponse(error.response);
    // }
    console.error("Error fetching initiative detail:", error);
    throw new Error("Failed to fetch initiative detail");
  }
};

export default GetInitiativesReallocation;
