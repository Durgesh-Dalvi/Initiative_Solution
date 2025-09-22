import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const ProfileMessage = async () => {
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  try {
    // const userProfileResponse = await axios.get(
    //   `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/LandingPageDB/GetMessage?logID=${employeeId}`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${accessToken}`
    //     }
    //   }
    // );
    const userProfileResponse = await AxiosInstance1.get(`/api/LandingPageDB/GetMessage?logID=${employeeId}`);

    const userProfileData = userProfileResponse.data.data;

    return userProfileData;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw new Error("Failed to fetch user profile data");
  }
};

export default ProfileMessage;
