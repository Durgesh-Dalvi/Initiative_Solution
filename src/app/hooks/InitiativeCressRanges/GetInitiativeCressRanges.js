import { useState, useEffect } from "react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1"; // Adjust path

const GetInitiativeCressRanges = (squertRangeID, refresh = false) => {
  const [IniCressData, setIniCressData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchIniCressRangesData = async () => {
    setLoading(true);
    try {
      const url = `/api/InitiativeMaster/GetCRESSRange`;
      const response = await AxiosInstance1.get(url, {
        params: {
          SQUERTRangeID: squertRangeID,
        },
      });

      if (response.status !== 200) throw new Error("Failed to fetch");

      const result = response.data;

      const list = result?.data?.InitiativeCRESSRangeEntity || [];

      setIniCressData(list);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIniCressRangesData();
  }, [squertRangeID, refresh]);

  return { IniCressData, loading, error };
};

export default GetInitiativeCressRanges;
