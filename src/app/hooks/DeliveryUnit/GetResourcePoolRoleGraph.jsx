import { useState, useEffect } from "react";
import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetResourcePoolRoleGraph = ({ ResourcePoolId }) => {
  const [RoleData, setRoleData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = `/api/OrganizationMasters/GetResourcePoolRoleGraph?ResourcePoolId=${ResourcePoolId}`;
        const response = await AxiosInstance1.get(url);
        handleUnauthorizedResponse(response);

        if (response.status !== 200) throw new Error("Failed to fetch resource role data");

        setRoleData(response.data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (ResourcePoolId) fetchData();
  }, [ResourcePoolId]);

  return { RoleData, loading, error };
};

export default GetResourcePoolRoleGraph;
