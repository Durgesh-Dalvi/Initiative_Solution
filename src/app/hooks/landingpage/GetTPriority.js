import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetTPriority = async () => {
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  try {
    const userProfileResponse = await AxiosInstance1.get(`/api/LandingPageDB/GetTPriority?logID=${employeeId}`);

    const userProfileData = userProfileResponse.data.data;

    return userProfileData;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw new Error("Failed to fetch user profile data");
  }
};

export default GetTPriority;
