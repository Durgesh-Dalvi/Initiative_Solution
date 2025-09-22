import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetQuickApproval = async () => {
  const accessToken = sessionStorage.getItem("access_token");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  try {
    const response = await AxiosInstance1.get(`/api/QuickNotification/GetQuickNotification?UserId=${employeeId}`);

    const notificationData = response.data.data;

    return notificationData;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw new Error("Failed to fetch quick approval data");
  }
};

export default GetQuickApproval;