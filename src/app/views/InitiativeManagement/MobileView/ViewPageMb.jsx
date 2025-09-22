import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import BasicDetailsMb from "./BasicDetailsMb";
import GetInitiativeDetail from "../../../hooks/Editpage/GetInitiativeDetail";
import GetInitiativeLinkAccess from "../../../hooks/Editpage/GetInitiativeLinkAccess";
import GetPrioritizationCheckList from "app/hooks/Editpage/GetPrioritizationCheckList";
import GetInitiativeStageDetails from "app/hooks/GetInitiativeStageDetails/GetInitiativeStageDetails";
import GetInitiativeWorkFlow from "app/hooks/Editpage/GetInitiativeWorkFlow";

const ViewPageMobile = ({
  ideaID,
  initiatives,
  initiativesID,
  setIsEditing,
  image,
  setRefresh,
  refresh,
  show,
  // Add these props to handle pagination state
  currentPage,
  setCurrentPage,
  onBackToList, // UPDATED: Use the custom back handler
}) => {
  const [userID, setUserID] = useState(null);
  const [initiativeStage, setInitiativeStage] = useState(null);
  const [iniLastComment, setIniLastComment] = useState(null);
  const [initiativeDetail, setInitiativeDetail] = useState(null);
  const [initiativeLinkAccess, setInitiativeLinkAccess] = useState(null);
  const [initiativesData, setInitiativesData] = useState(null);
  const [prioritizationCheckList, setPrioritizationCheckList] = useState(null);
  const [loading, setLoading] = useState(true);

  console.log("initiativesID Mobile View:", initiativesID);

  // UPDATED: Use the custom back handler if provided
  const handleGoBack = () => {
    // Reset states first
    setInitiativeDetail(null);
    setInitiativeStage(null);
    setIniLastComment(null);
    setInitiativeLinkAccess(null);
    setPrioritizationCheckList(null);
    setLoading(false); // Set loading to false to prevent loading screen
    
    // Use custom back handler if provided, otherwise use default behavior
    if (onBackToList) {
      onBackToList();
    } else {
      // Default behavior - immediately set editing to false
      setIsEditing(false);
      
      // Force refresh after a small delay
      setTimeout(() => {
        setRefresh((prev) => !prev);
      }, 50);
    }
  };

  // Scroll to top function
  const scrollToTop = () => {
    // Multiple approaches to ensure scroll to top works
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.scrollTop = 0; // For Safari
    document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
  };

  
  useEffect(() => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    setUserID(userdata?.employeeId);
  }, []);

  useEffect(() => {
    if (userID && initiativesID) {
      const fetchData = async () => {
        setLoading(true);
        
        // Scroll to top immediately when starting to fetch data
        scrollToTop();
        
        try {
          // Clear previous data before fetching new data
          setInitiativeDetail(null);
          setInitiativeStage(null);
          setIniLastComment(null);
          setInitiativeLinkAccess(null);
          setPrioritizationCheckList(null);

          // Fetch initiative details
          const detail = await GetInitiativeDetail(initiativesID, userID);
          setInitiativeDetail(detail);
          setInitiativesData(initiatives);

          // Fetch link access
          const linkAccess = await GetInitiativeLinkAccess(initiativesID, userID);
          setInitiativeLinkAccess(linkAccess);

          // Fetch prioritization checklist
          const prioritizationCheckList = await GetPrioritizationCheckList(
            initiativesID,
            userID
          );
          setPrioritizationCheckList(prioritizationCheckList);

          // Fetch stage details
          const stage = await GetInitiativeStageDetails(initiativesID);
          setInitiativeStage(stage);

          // Fetch workflow comments
          const lastApprovalComment = await GetInitiativeWorkFlow(initiativesID);
          setIniLastComment(lastApprovalComment);

        } catch (error) {
          console.error("Error fetching data:", error);
          // Reset states on error
          setInitiativeDetail(null);
          setInitiativeStage(null);
          setIniLastComment(null);
          setInitiativeLinkAccess(null);
          setPrioritizationCheckList(null);
        } finally {
          setLoading(false);
          // Scroll to top again after loading is complete
          setTimeout(() => {
            scrollToTop();
          }, 100);
        }
      };

      fetchData();
    }
  }, [userID, initiativesID,refresh]); // Removed refresh and currentPage from dependencies

  // Effect to scroll to top when component mounts or initiativesID changes
  useEffect(() => {
    if (initiativesID) {
      scrollToTop();
    }
  }, [initiativesID]);

  // Cleanup function when component unmounts
  useEffect(() => {
    return () => {
      // Cleanup states when component unmounts
      setInitiativeDetail(null);
      setInitiativeStage(null);
      setIniLastComment(null);
      setInitiativeLinkAccess(null);
      setPrioritizationCheckList(null);
    };
  }, []);

  if (loading) {
    return (
      <>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          backgroundColor: '#f8f9fa',
          position: 'fixed', // Make loading screen fixed to prevent scroll issues
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999
        }}>
          <div style={{
            padding: '20px',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div className="loading-spinner"></div>
              <p style={{ margin: '16px 0 0 0', color: '#666' }}>Loading details...</p>
            </div>
          </div>
        </div>
        
        <style jsx>{`
          .loading-spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #007bff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </>
    );
  }

  console.log(initiativeStage, "stage data in mobile view");
  
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8f9fa',
      // Only show on mobile and tablet
      display: window.innerWidth >= 1024 ? 'none' : 'block',
      // Ensure the container starts from top
      paddingTop: 0,
      marginTop: 0
    }}>
      <BasicDetailsMb
        initiativesID={initiativesID}
        initiativeDetail={initiativeDetail}
        setInitiativeDetail={setInitiativeDetail}
        image={image}
        setRefresh1={setRefresh}
        refresh={refresh}
        setRefresh={setRefresh}
        initiativesData={initiativesData}
        initiativeStage={initiativeStage}
        iniLastComment={iniLastComment}
        onBack={handleGoBack} // Pass the updated back handler
      />
    </div>
  );
};

export default ViewPageMobile;