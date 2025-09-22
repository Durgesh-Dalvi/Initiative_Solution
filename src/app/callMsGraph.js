import AxiosInstance1 from "./hooks/AxiosInstance/AxiosInstance1";

export async function callMsGraph(accessToken) {
   try {
    const response = await AxiosInstance1.get(`/api/UserProfile/Get?emailId=saji@whizible.net`);

    return response?.data;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
  // const headers = new Headers();
  // const bearer = `Bearer ${accessToken}`;

  // headers.append("Authorization", bearer);

  // const options = {
  //   method: "GET",
  //   headers: headers
  // };

  // // Replace with your custom API endpoint
  // return fetch(
  //   `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/UserProfile/Get?emailId=saji@whizible.net`,
  //   options
  // )
  //   .then((response) => response.json())
  //   .catch((error) => {
  //     console.error("Error fetching user profile:", error);
  //   });
}
