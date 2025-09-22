import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetAlertNot = async () => {
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  try {
    const userProfileResponse = await AxiosInstance1.get(`/api/LandingPageDB/GetAlertNot?logID=${employeeId}`);

    const userProfileData = userProfileResponse.data.data;

    return userProfileData;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw new Error("Failed to fetch user profile data");
  }
};

export default GetAlertNot;
