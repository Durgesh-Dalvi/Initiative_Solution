import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const stats = async (value) => {
  //Added By Parth.G on 25-10-2023 for Statics data
  const flag = value ? value : false;

  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  try {
    // const userProfileResponse = await axios.get(
    //   `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/LandingPageDB/GetStatistics?logID=${employeeId}&Flag=${flag}`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${accessToken}`,
    //     },
    //   }
    // );

    const userProfileResponse = await AxiosInstance1.get(`/api/LandingPageDB/GetStatistics?logID=${employeeId}&Flag=${flag}`);

    const userProfileData = userProfileResponse.data.data;

    return userProfileData;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw new Error("Failed to fetch user profile data");
  }
};

export default stats;
