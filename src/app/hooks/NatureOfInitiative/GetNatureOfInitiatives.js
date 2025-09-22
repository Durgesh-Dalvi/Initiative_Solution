import { useState, useEffect } from "react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1"; // Adjust path

const GetNatureOfInitiatives = (page, itemsPerPage, searchFilters = {}, refresh = false) => {
  const [NOI_ListData, setNOI_ListData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNOIListData = async () => {
    setLoading(true);
    try {
      const url = `/api/InitiativeMaster/GetNatureOfInitiatives`;
      const response = await AxiosInstance1.get(url, {
        params: {
          PageNumber: page,
          PageSize: itemsPerPage,
          ...searchFilters,
        },
      });

      if (response.status !== 200) throw new Error("Failed to fetch");

      const result = response.data;

      const list = result?.data?.NatureOfInitiativeEntity || [];
      const count = result?.data?.PaginationEntity?.[0]?.totalRecords || 0;

      setNOI_ListData(list);
      setTotalCount(count);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNOIListData();
  }, [page, itemsPerPage, searchFilters, refresh]);

  return { NOI_ListData, totalCount, loading, error };
};

export default GetNatureOfInitiatives;
