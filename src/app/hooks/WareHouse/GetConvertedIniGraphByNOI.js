import { useState, useEffect } from "react";
import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetConvertedIniGraphByOU = (searchParams) => {
  const [ConvertedIni2, setConvertedIni2] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = sessionStorage.getItem("access_token");
        const url = `/api/WareHouseIni/GetWareHouseIniGraphByNOI`;

        const response = await AxiosInstance1.get(url, {
          params: searchParams // Pass searchParams as query parameters
        });

        if (response.status !== 200) {
          throw new Error("Failed to fetch currency data");
        }
        console.log("currencyData122", response.data.data);
        setConvertedIni2(response.data.data);
      } catch (error) {
        setError(error.message);
        console.error("Error fetching currency data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]); // Depend on searchParams
  console.log("graph1113", ConvertedIni2);
  return { ConvertedIni2, loading, error };
};

export default GetConvertedIniGraphByOU;
