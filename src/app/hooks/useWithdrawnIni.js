import { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import AxiosInstance1 from "./AxiosInstance/AxiosInstance1";
const useWithdrawnIni = () => {
  const [withdrawnIni, setWithdrawnIni] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = sessionStorage.getItem("access_token");
        const response = await AxiosInstance1.get(`/api/WithdrawnIni/Get`);

        if (response.status !== 200) {
          throw new Error("Failed to fetch dashboard data");
        }

        setWithdrawnIni(response?.data?.data?.listwithdrawnIni);
      } catch (error) {
        setError(error.message);
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { withdrawnIni, loading, error };
};

export default useWithdrawnIni;
