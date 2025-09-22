import { useState, useEffect } from "react";
import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";
const GetCompletedIniGraphByConvertedTo = (searchParams) => {
  const [CompletedIni1, setCompletedIni1] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const loginType = userdata?.loginType;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = sessionStorage.getItem("access_token");
        const url = `/api/CompletedIni/GetCompletedIniGraphByConverTo?UserID=${employeeId}&LoginType=${loginType}`;

        const response = await AxiosInstance1.get(url, {
          params: searchParams // Pass searchParams as query parameters
        });
        console.log("handleUnauthorizedResponse");

        if (response.status !== 200) {
          throw new Error("Failed to fetch currency data");
        }
        console.log("currencyData1", response.data);
        setCompletedIni1(response.data.data);
      } catch (error) {
        setError(error.status);

        if (error.request.status == 401) {
          handleUnauthorizedResponse(error.request);
        }
        console.error("Error fetching currency data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]); // Depend on searchParams

  return { CompletedIni1, loading, error };
};

export default GetCompletedIniGraphByConvertedTo;
