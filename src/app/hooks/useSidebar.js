import { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import AxiosInstance1 from "./AxiosInstance/AxiosInstance1";
// refreshFlag Added By Madhuri.K on 12 Jun 2025
const useSidebar = (refreshFlag) => {
  const [SidebarData, setSidebarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = sessionStorage.getItem("access_token");
        const userdata = JSON.parse(sessionStorage.getItem("user"));
        const empId = userdata?.employeeId;
        const url =  `/api/Navigation/Get?employeeId=${empId}`
        const response = await AxiosInstance1.get(url);

        if (response.status !== 200) {
          throw new Error("Failed to fetch dashboard data");
        }
        setSidebarData(response?.data?.data?.leftMenu);
      } catch (error) {
        // setError(error.message);
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    // Commented By Madhuri.K on 12 Jun 2025
    //   const delayFetch = setTimeout(() => {
    //     fetchData();
    //   }, 3000);
    //   // fetchData();
    // }, []);
    const delayFetch = setTimeout(() => {
      fetchData();
    }, 3000); // Optional delay (you can reduce/remove it if needed)

    return () => clearTimeout(delayFetch); // Clean up
  }, [refreshFlag]); // <== Trigger re-fetch on refreshToggle change

  return { SidebarData, loading, error };
};

export default useSidebar;
