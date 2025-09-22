import { useState, useEffect } from "react";
import axios from "axios";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const useCurrencyMaster = (searchParams) => {
  const [currencyData, setCurrencyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  console.log("searchParams", searchParams);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = sessionStorage.getItem("access_token");
        const url = `/api/CurrencyMaster/Get`;

        const response = await AxiosInstance1.get(url, {
          params: searchParams // Pass searchParams as query parameters
        });

        if (response.status !== 200) {
          throw new Error("Failed to fetch currency data");
        }
        console.log("currencyData1", response.data);
        setCurrencyData(response.data.data.listCurrencyMaster);
      } catch (error) {
        setError(error.message);
        console.error("Error fetching currency data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]); // Depend on searchParams

  return { currencyData, loading, error };
};

export default useCurrencyMaster;
