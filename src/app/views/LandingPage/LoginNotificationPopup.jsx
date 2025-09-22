import React, { useState, useEffect } from "react";
import EditPage from "../InitiativeManagement/Edit/EditPage";
import { useNavigate } from "react-router-dom";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";

const LoginNotificationPopup = ({ isOpen, onClose, notificationData }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [animationDirection, setAnimationDirection] = useState("opening");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const [blockedIds, setBlockedIds] = useState([]); // Track which initiatives are blocked
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setAnimationDirection("opening");
      // Start animation after element is rendered
      const timer = setTimeout(() => setIsAnimating(true), 50);
      return () => clearTimeout(timer);
    } else {
      setAnimationDirection("closing");
      setIsAnimating(false);
      // Wait for animation to complete before removing from DOM
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleClose = () => {
    setAnimationDirection("closing");
    setIsAnimating(false);
    const timer = setTimeout(() => {
      setShouldRender(false);
      onClose();
    }, 600);
    return () => clearTimeout(timer);
  };

  const getTransform = () => {
    if (isAnimating) {
      return "scale(1) translateX(0) translateY(0) rotate(0deg)";
    } else {
      if (animationDirection === "opening") {
        return "scale(0.5) translateX(-800px) translateY(-400px) rotate(-720deg)";
      } else {
        return "scale(0.5) translateX(800px) translateY(-400px) rotate(720deg)";
      }
    }
  };

  // const handleApprove = (initiativeCode, initiativeName) => {
  //   console.log(`Approving: ${initiativeCode} - ${initiativeName}`);
  //   navigate(`/InitiativeManagement/${initiativeCode}`);
  //   handleClose();
  // };

  const handleView = async (initiativeCode) => {
    try {
      const empId = userdata?.employeeId;
      const roleID = userdata?.postId;

      // Condition 1: Find 'Initiative' tagname and check if its add, delete, edit, view access of 'Initiative' not present that case page isn't redirected to edit page
      const accessResponse = await AxiosInstance1.get(
        `/api/PageAccess/Get?tagId=2173&roleID=${roleID}`
      );

      const pageAccessList = accessResponse?.data?.data?.lstPageAcess ?? [];

      const initiativeAccess = pageAccessList.find(
        (item) => item.tagId === 2173 && item.tagname === "Initiative"
      );

      const noAccess =
        initiativeAccess &&
        !initiativeAccess.a &&
        !initiativeAccess.d &&
        !initiativeAccess.e &&
        !initiativeAccess.v;

      if (noAccess) {
        toast.info("You don't have access.");
        setBlockedIds((prev) => [...prev, initiativeCode]);
        return;
      }

      const url = `/api/Navigation/Get?employeeId=${empId}`;
      const response = await AxiosInstance1.get(url);
      const leftMenu = response?.data?.data?.leftMenu;

      // Condition 2: leftMenu must exist and not be empty
      if (!Array.isArray(leftMenu) || leftMenu.length === 0) {
        toast.info("You don't have access.");
        setBlockedIds((prev) => [...prev, initiativeCode]);
        return;
      }

      // Condition 3: Find 'Initiative Management' and check if its children contain 'Initiative'
      const initiativeManagement = leftMenu.find(
        (item) => item.tagName === "Initiative Management"
      );

      const hasInitiativeChild = initiativeManagement?.children?.some(
        (child) => child.tagName === "Initiative"
      );

      if (!hasInitiativeChild) {
        toast.info("You don't have access.");
        setBlockedIds((prev) => [...prev, initiativeCode]);
        return;
      }

      navigate(`/InitiativeManagement/${initiativeCode}`);
      handleClose();
    } catch (error) {
      alert("Error checking access");
    }
  };

  const renderApprovalCards = () => {
    if (
      !notificationData?.approvalReminder ||
      !Array.isArray(notificationData.approvalReminder)
    ) {
      return null;
    }

    return notificationData.approvalReminder.map((item, index) => (
      <div
        key={index}
        style={{
          border: "1px solid #e0e0e0",
          borderRadius: "6px",
          padding: "12px",
          marginBottom: "8px",
          backgroundColor: "#fff8e1",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: "13px",
              fontWeight: "600",
              color: "#333",
              marginBottom: "4px",
            }}
          >
            Initiative Code: {item.initiativeCode}
          </div>
          <div style={{ fontSize: "12px", color: "#666" }}>
            Initiative Name: {item.initiativeName}
          </div>
          <div style={{ fontSize: "12px", color: "#666" }}>
            Comment: {item.remark}
          </div>
        </div>
        <button
          onClick={() => handleView(item.ideaID)}
          style={{
            backgroundColor: "#4caf50",
            color: "white",
            border: "none",
            borderRadius: "4px",
            padding: "6px 12px",
            fontSize: "12px",
            cursor: "pointer",
            fontWeight: "500",
            transition: "background-color 0.2s ease",
          }}
          onMouseEnter={(e) => (e.target.style.backgroundColor = "#45a049")}
          onMouseLeave={(e) => (e.target.style.backgroundColor = "#4caf50")}
        >
          view
        </button>
      </div>
    ));
  };

  const renderAgingCards = () => {
    if (
      !notificationData?.agingStatus ||
      !Array.isArray(notificationData.agingStatus)
    ) {
      return null;
    }

    return notificationData.agingStatus.map((item, index) => (
      <div
        key={index}
        style={{
          border: "1px solid #e0e0e0",
          borderRadius: "6px",
          padding: "12px",
          marginBottom: "8px",
          backgroundColor: "#ffebee",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: "13px",
              fontWeight: "600",
              color: "#333",
              marginBottom: "4px",
            }}
          >
            Initiative Code: {item.initiativeCode}
          </div>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "2px" }}>
            Initiative Name: {item.initiativeName}
          </div>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "2px" }}>
            Days Overdue: {item.daysOverdue}
          </div>
        </div>
        <button
          onClick={() => handleView(item.ideaID)}
          style={{
            backgroundColor: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "4px",
            padding: "6px 12px",
            fontSize: "12px",
            cursor: "pointer",
            fontWeight: "500",
            transition: "background-color 0.2s ease",
          }}
          onMouseEnter={(e) => (e.target.style.backgroundColor = "#d32f2f")}
          onMouseLeave={(e) => (e.target.style.backgroundColor = "#f44336")}
        >
          View
        </button>
      </div>
    ));
  };

  // New function to render upcoming approval cards
  const renderUpcomingCards = () => {
    if (
      !notificationData?.upcomingApproval ||
      !Array.isArray(notificationData.upcomingApproval)
    ) {
      return null;
    }

    return notificationData.upcomingApproval.map((item, index) => (
      <div
        key={index}
        style={{
          border: "1px solid #e0e0e0",
          borderRadius: "6px",
          padding: "12px",
          marginBottom: "8px",
          backgroundColor: "#e8f5e8",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: "13px",
              fontWeight: "600",
              color: "#333",
              marginBottom: "4px",
            }}
          >
            Initiative Code: {item.initiativeCode}
          </div>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "2px" }}>
            Initiative Name: {item.initiativeName}
          </div>
          {item.upcomingDays && (
            <div
              style={{ fontSize: "12px", color: "#666", marginBottom: "2px" }}
            >
              Due in: {item.upcomingDays}
            </div>
          )}
        </div>
        <button
          onClick={() => handleView(item.ideaID)}
          style={{
            backgroundColor: "#2196f3",
            color: "white",
            border: "none",
            borderRadius: "4px",
            padding: "6px 12px",
            fontSize: "12px",
            cursor: "pointer",
            fontWeight: "500",
            transition: "background-color 0.2s ease",
          }}
          onMouseEnter={(e) => (e.target.style.backgroundColor = "#1976d2")}
          onMouseLeave={(e) => (e.target.style.backgroundColor = "#2196f3")}
        >
          View
        </button>
      </div>
    ));
  };

  // Helper function to check if we need separators
  const shouldShowSeparator = (currentSection, nextSection) => {
    return currentSection > 0 && nextSection > 0;
  };

  // Don't render if there's no notification data or if shouldRender is false
  if (!shouldRender || !notificationData) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: `rgba(0, 0, 0, ${isAnimating ? 0.5 : 0})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999999,
        transition: "background-color 0.6s ease-in-out",
      }}
      onClick={handleClose}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px",
          transform: getTransform(),
          opacity: isAnimating ? 1 : 0,
          transition: "all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
          transformOrigin: "center center",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <button
            onClick={handleClose}
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              backgroundColor: "#ffffff",
              border: "none",
              color: "#000",
              fontSize: "20px",
              fontWeight: "bold",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.3)",
              zIndex: 1000000,
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              transform: "scale(1)",
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "scale(1.1)";
              e.target.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "scale(1)";
              e.target.style.boxShadow = "0 2px 10px rgba(0, 0, 0, 0.3)";
            }}
          >
            ×
          </button>
        </div>

        <div
          style={{
            backgroundColor: "white",
            borderRadius: "10px",
            padding: "20px",
            minWidth: "500px",
            maxWidth: "700px",
            maxHeight: "70vh",
            boxShadow: isAnimating
              ? "0 5px 20px rgba(0, 0, 0, 0.3)"
              : "0 20px 60px rgba(0, 0, 0, 0.6)",
            transition: "box-shadow 0.6s ease-in-out",
          }}
        >
          <h2
            style={{
              textAlign: "center",
              color: "#333",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Notifications & Alerts
          </h2>
          <hr style={{ border: "1px solid #ccc" }} />

          {/* {isEditing && (
            <EditPage
              initiativesID={initiativeId}
              setIsEditing={setIsEditing}
              setRefresh12={setRefresh12}
              refresh12={refresh12}
            />
          )} */}

          <div style={{ overflowY: "auto", maxHeight: "57vh" }}>
            {/* Quick Approval Section */}
            {notificationData.pendingCount > 0 && (
              <>
                <div style={{ marginBottom: "20px" }}>
                  <h3
                    style={{
                      color: "#ff9800",
                      fontSize: "16px",
                      marginBottom: "12px",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    Quick Approval Initiatives
                    <span
                      style={{
                        marginLeft: "10px",
                        backgroundColor: "#ff9800",
                        color: "white",
                        padding: "2px 8px",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    >
                      {notificationData.pendingCount} pending
                    </span>
                  </h3>
                  {renderApprovalCards()}
                </div>
              </>
            )}

            {/* Separator between Quick Approval and Aging */}
            {shouldShowSeparator(
              notificationData.pendingCount,
              notificationData.agingCount
            ) && <hr style={{ border: "1px solid #ccc", margin: "15px 0" }} />}

            {/* Aging Status Section */}
            {notificationData.agingCount > 0 && (
              <>
                <div style={{ marginBottom: "20px" }}>
                  <h3
                    style={{
                      color: "#f44336",
                      fontSize: "16px",
                      marginBottom: "12px",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    Aging Status of Initiatives
                    <span
                      style={{
                        marginLeft: "10px",
                        backgroundColor: "#f44336",
                        color: "white",
                        padding: "2px 8px",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    >
                      {notificationData.agingCount} overdue
                    </span>
                  </h3>
                  {renderAgingCards()}
                </div>
              </>
            )}

            {/* Separator between Aging and Upcoming */}
            {shouldShowSeparator(
              notificationData.agingCount,
              notificationData.upcomingCount
            ) && <hr style={{ border: "1px solid #ccc", margin: "15px 0" }} />}

            {/* Upcoming Approval Section */}
            {notificationData.upcomingCount > 0 && (
              <>
                <div style={{ marginBottom: "15px" }}>
                  <h3
                    style={{
                      color: "#2196f3",
                      fontSize: "16px",
                      marginBottom: "12px",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    Upcoming Approval of Initiatives
                    <span
                      style={{
                        marginLeft: "10px",
                        backgroundColor: "#2196f3",
                        color: "white",
                        padding: "2px 8px",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    >
                      {notificationData.upcomingCount} upcoming
                    </span>
                  </h3>
                  {renderUpcomingCards()}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginNotificationPopup;
