import { useState, useEffect } from "react";
import axios from "axios";
import { handleUnauthorizedResponse } from "../../apiHelper";
import AxiosInstance1 from "../AxiosInstance/AxiosInstance1";

const GetIniLinkingDetails = (searchFilters, pageNo, refresh) => {
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const [iniLinking, setIniLinking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Passed UserID and LoginType by Gauri on 27 Mar 2025
  const params = [
    // searchFilters?.intNatureOfDemandID && `intNatureOfDemandID=${searchFilters?.intNatureOfDemandID}`,
    searchFilters?.intBusinessGroupID && `intBusinessGroupID=${searchFilters?.intBusinessGroupID}`,
    searchFilters?.intOrganizationUnit && `intOrganizationUnit=${searchFilters?.intOrganizationUnit}`,
    searchFilters?.InitiativeTitle && `strTitle=${searchFilters?.InitiativeTitle}`,
    searchFilters?.strDemandCode && `strDemandCode=${searchFilters?.strDemandCode}`,
    searchFilters?.Command && `Command=${searchFilters?.Command}`,
    // searchFilters?.strStatusID && `strStatusID=${searchFilters?.strStatusID}`,
    // `UserID=${employeeId}`,
  ].filter(Boolean); // Filter out any undefined values

  // Join parameters to create the query string
  // const queryString =
  //   params.length > 0 ? `?${params.join("&")}&PageNumber=${pageNo}` : `?PageNumber=${pageNo}`;

  const fetchData = async () => {
    try {
      // const statusID = searchFilters?.strStatusID ? searchFilters.strStatusID : 5;
      const parsedNOI_ID = Number(searchFilters?.intNatureOfDemandID);
      const NOI_ID = parsedNOI_ID > 0 ? parsedNOI_ID : 1;
      const parsedStatusID = Number(searchFilters?.strStatusID);
      const Command = !searchFilters?.Command ? "Default" : searchFilters.Command;
      const statusID = parsedStatusID > 0 ? parsedStatusID : 6;
      console.log("Parsed Status ID:", statusID);
      console.log(
        "API CALL:",
        `/api/InitiativeTracking/GetInitiativeStageLinking`,
        {
          intNatureOfDemandID: NOI_ID,
          strStatusID: statusID,
          // Command: Command,
          PageNumber: pageNo,
          ...searchFilters,
        }
      );
      // const url = `/api/InitiativeTracking/GetInitiativeStageLinking${queryString}`;
      // const url = `/api/InitiativeTracking/GetInitiativeStageLinking?strStatusID=${statusID}&PageNumber=${pageNo}`;
      const url = `/api/InitiativeTracking/GetInitiativeStageLinking`;
      // const params = {
      //   strStatusID: statusID,
      //   PageNumber: pageNo,
      //   ...searchFilters,
      //   // PageSize: 2
      // };
      const response = await AxiosInstance1.get(url, {
        params: {
          intNatureOfDemandID: NOI_ID,
          strStatusID: statusID,
          Command: Command,
          PageNumber: pageNo,
          ...searchFilters,
        },
      });
      // handleUnauthorizedResponse(response);
      if (response.status !== 200) {
        throw new Error(`Failed to fetch data: ${response.status}`);
      }

      console.log("Graph Data:", response.data);
      setIniLinking(response.data.data);
      console.log("iniLinking Graph Data:", iniLinking);
    } catch (error) {
      // if (error.response) {
      //   handleUnauthorizedResponse(error.response);
      // }
      setError(error.message || "An unexpected error occurred");
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();

  }, [searchFilters, pageNo, refresh]); // Depend on searchParams

  return { iniLinking, loading, error };
};

export default GetIniLinkingDetails;
