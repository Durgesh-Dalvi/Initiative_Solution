import { useState, useEffect } from "react";
import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";
const GetCompletedIniGraphByNOI = (searchParams) => {
  const [CompletedIni2, setCompletedIni2] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const loginType = userdata?.loginType;
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = sessionStorage.getItem("access_token");
        const url = `/api/CompletedIni/GetCompletedIniGraphByNOI?UserID=${employeeId}&LoginType=${loginType}`;

        const response = await AxiosInstance1.get(url, {
          params: searchParams // Pass searchParams as query parameters
        });
        handleUnauthorizedResponse(response);
        if (response.status !== 200) {
          throw new Error("Failed to fetch currency data");
        }
        console.log("currencyData122", response.data.data);
        setCompletedIni2(response.data.data);
      } catch (error) {
        setError(error.message);
        console.error("Error fetching currency data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]); // Depend on searchParams
  console.log("graph1113", CompletedIni2);
  return { CompletedIni2, loading, error };
};

export default GetCompletedIniGraphByNOI ;
