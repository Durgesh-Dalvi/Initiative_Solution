import { useState, useEffect } from "react";
import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";
const GetOUMaleFemaleRatio = (searchParams) => {
  const [OrgUnitRatio, setOrgUnitRatio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  // const loginType = userdata?.loginType;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = `/api/OrganizationMasters/GetOUMaleFemaleRatio?UserID=${employeeId}&LocationID=${searchParams?.LocationID}`;
        const response = await AxiosInstance1.get(url);
        handleUnauthorizedResponse(response);
        if (response.status !== 200) throw new Error("Failed to fetch ratio data");

        setOrgUnitRatio(response.data.data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (searchParams?.LocationID) {
      fetchData();
    }
  }, [searchParams?.LocationID]);   // ✅ only rerun when LocationID changes

  return { OrgUnitRatio, loading, error };
};

export default GetOUMaleFemaleRatio;
