import React, { useState, useEffect } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import ProfileCard from "./ProfileCard";
import StatisticsCard from "./StatisticsCard";
import AlertNotification from "./AlertNotification";
import TodayPriority from "./TodayPriority";
import QuickInbox from "./QuickInbox";
import MyTimeline from "./MyTimeline";
import { FaSync, FaRandom, FaCamera, FaLock, FaUnlock } from "react-icons/fa";
import { captureFullPageScreenshot } from "../Action/screenshotUtils";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import stats from "../../hooks/landingpage/stats";
import ProfileMessage from "../../hooks/landingpage/ProfileMessage";
import GetAlertNot from "../../hooks/landingpage/GetAlertNot";
import GetMTimeline from "../../hooks/landingpage/GetMTimeline";
import GetQinbox from "../../hooks/landingpage/GetQinbox";
import GetTPriority from "../../hooks/landingpage/GetTPriority";
import LoginNotificationPopup from "./LoginNotificationPopup";
import GetQuickApproval from "../../hooks/landingpage/GetQuickApproval";

const ResponsiveGridLayout = WidthProvider(Responsive);

const defaultLayout = [
  // Commented and Code Added By Madhuri.K on 22-04-2025
  // { i: "profile", x: 0, y: 0, w: 3, h: 1, minW: 3, maxW: 3, minH: 1, maxH: 1 },
  // {
  //   i: "statistics",
  //   x: 0,
  //   y: 1,
  //   w: 3,
  //   h: 1,
  //   minW: 3,
  //   maxW: 3,
  //   minH: 1,
  //   maxH: 1,
  // },
  // { i: "alert", x: 3, y: 0, w: 1, h: 2, minW: 1, maxW: 1, minH: 2, maxH: 2 },
  // Commented and Code Added By Madhuri.K on 22-04-2025

  { i: "profile", x: 0, y: 0, w: 3, h: 1, minW: 2, maxW: 3, minH: 1, maxH: 1 },
  { i: "alert", x: 3, y: 0, w: 1, h: 1, minW: 1, maxW: 1, minH: 1, maxH: 1 },
  { i: "statistics",x: 0, y: 1, w: 4, h: 1,minW: 3, maxW: 4, minH: 1,maxH: 1,},
  { i: "timeline", x: 0, y: 2, w: 1, h: 1, minW: 1, maxW: 2, minH: 1, maxH: 1 },
  { i: "quick", x: 1, y: 2, w: 1.5, h: 1, minW: 1, maxW: 2, minH: 1, maxH: 1 },
  { i: "today", x: 3, y: 2, w: 1.5, h: 1, minW: 1, maxW: 2, minH: 1, maxH: 1 },
];

const Dashboard = () => {
  const [layout, setLayout] = useState(defaultLayout);
  const [isDraggable, setIsDraggable] = useState(false);
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const [userProfileData, setUserProfileData] = useState(null);
  const [usermessage, setUserUsermessage] = useState(null);
  const [qinbox, setQinbox] = useState(null);
  const [alertNot, setAlertNot] = useState(null);
  const [mTimeline, setMTimeline] = useState(null);
  const [tPriority, setTPriority] = useState(null);
  const [date, setDate] = useState(new Date());
  const [prevMonth, setPrevMonth] = useState(date.getMonth());
  const [prevYear, setPrevYear] = useState(date.getFullYear());
  const [refrsh, setRefresh] = useState(true);
  // New state for popup functionality
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [notificationData, setNotificationData] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Function to process API response and check if popup should be shown
const processNotificationData = (apiResponse) => {
  console.log("Processing API response:", apiResponse);

  if (!apiResponse || !apiResponse.InitativeNotificationEntity) {
    console.log("No InitativeNotificationEntity found");
    return null;
  }

  const initiatives = apiResponse.InitativeNotificationEntity;
  const quickApprovalCount =
    apiResponse.NoOfQuickApprovalIniNotificationEntity?.[0]
      ?.noOfQuickApprovalIni || 0;
  const delayedCount =
    apiResponse.NoOfDelayedIniNotificationEntity?.[0]?.noOfDelayedIni || 0;
  const upcomingCount =
    apiResponse.NoofUpcommingIniNotificationEntity?.[0]?.noOfUpcommingIni || 0;

  console.log("Counts:", { quickApprovalCount, delayedCount, upcomingCount });

  // Filter initiatives for quick approval (isQuickApproval: 1)
  const quickApprovalInitiatives = initiatives.filter(
    (item) => item.isQuickApproval === 1
  );

  // Filter initiatives for delayed/aging (isDelayed: 1)
  const delayedInitiatives = initiatives.filter(
    (item) => item.isDelayed === 1
  );

  // Filter initiatives for upcoming approval (isUpComming: 1)
  const upcomingInitiatives = initiatives.filter(
    (item) => item.isUpComming === 1
  );

  console.log("Filtered initiatives:", {
    quickApprovalInitiatives,
    delayedInitiatives,
    upcomingInitiatives,
  });

  // Check if there's any relevant data to show
  if (
    quickApprovalInitiatives.length === 0 &&
    delayedInitiatives.length === 0 &&
    upcomingInitiatives.length === 0
  ) {
    console.log("No relevant data to show");
    return null;
  }

  // Transform data to match popup component structure
  const processedData = {
    approvalReminder: quickApprovalInitiatives.map((item) => ({
      initiativeCode: item.demandCode,
      initiativeName: item.title,
      ideaID: item.ideaID,
      remark: item.remark,
    })),
    agingStatus: delayedInitiatives.map((item) => ({
      initiativeCode: item.demandCode,
      initiativeName: item.title,
      daysOverdue: `${item.isDelayedBy} days`,
      ideaID: item.ideaID,
    })),
    upcomingApproval: upcomingInitiatives.map((item) => ({
      initiativeCode: item.demandCode,
      initiativeName: item.title,
      ideaID: item.ideaID,
      upcomingDays: item.isUpCommingBy > 0 ? `${item.isUpCommingBy} days` : "Today",
    })),
    pendingCount: quickApprovalCount,
    agingCount: delayedCount,
    upcomingCount: upcomingCount,
  };

  console.log("Processed data:", processedData);
  return processedData;
};

  // Function to fetch login notification data
  const fetchLoginNotificationData = async () => {
    try {
      const apiResponse = await GetQuickApproval();
      const processedData = processNotificationData(apiResponse);
      return processedData;
    } catch (error) {
      console.error("Failed to fetch login notification data:", error);
      return null;
    }
  };

  const fetchStatsData = async () => {
    try {
      const data = await stats(true);
      setUserProfileData(data.listLandingDBStatistics[0]);
    } catch (error) {
      console.error("Failed to fetch user profile data:", error);
    }
  };

  const fetchMTimelineData = async (year, month) => {
    try {
      const data = await GetMTimeline(year, month);
      setMTimeline(data);
    } catch (error) {
      console.error("Failed to fetch timeline data:", error);
    }
  };

  const fetchAlertNotData = async () => {
    try {
      const data = await GetAlertNot();
      setAlertNot(data);
    } catch (error) {
      console.error("Failed to fetch alert notifications:", error);
    }
  };

  const fetchQinboxData = async () => {
    try {
      const data = await GetQinbox();
      setQinbox(data);
    } catch (error) {
      console.error("Failed to fetch quick inbox data:", error);
    }
  };

  const fetchProfileMessageData = async () => {
    try {
      const data = await ProfileMessage();
      setUserUsermessage(data);
    } catch (error) {
      console.error("Failed to fetch profile message:", error);
    }
  };

  const fetchTPriorityData = async () => {
    try {
      const data = await GetTPriority();
      setTPriority(data);
    } catch (error) {
      console.error("Failed to fetch today priority data:", error);
    }
  };

  // Function to load all dashboard data
  const loadDashboardData = async () => {
    await Promise.all([
      fetchStatsData(),
      fetchProfileMessageData(),
      fetchQinboxData(),
      fetchTPriorityData(),
      fetchAlertNotData(),
    ]);
  };

  useEffect(() => {
    const initializeApp = async () => {
      if (isInitialLoad) {
        // First, check for login notifications
        const notificationData = await fetchLoginNotificationData();
        if (notificationData) {
          // If notifications exist, show popup
          setNotificationData(notificationData);
          setIsPopupOpen(true);
        }
        // Load dashboard data regardless of notification status
        await loadDashboardData();
        setIsInitialLoad(false);
      }
    };

    initializeApp();
  }, [isInitialLoad]);

  // Regular refresh effect (when user clicks refresh button)
  useEffect(() => {
    if (!isInitialLoad && refrsh !== true) {
      loadDashboardData();
    }
  }, [refrsh, isInitialLoad]);

  useEffect(() => {
    fetchMTimelineData(prevMonth, prevYear);
  }, [prevMonth, prevYear]);

  const handleDateChange = (newDate) => {
    setDate(newDate);
  };

  const toggleDraggable = () => {
    setIsDraggable((prev) => !prev);
  };

  const resetLayout = () => {
    window.location.reload();
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
    setNotificationData(null);
  };

  return (
    <>
      {/* Login Notification Popup */}
      <LoginNotificationPopup
        isOpen={isPopupOpen}
        onClose={handleClosePopup}
        notificationData={notificationData}
      />
      <div
        className={
          tPriority?.listLandingDBTPriority?.length > 0
            ? "dimmed-dashboard"
            : ""
        }
        style={{
          padding: "2px",
          backgroundColor: "#F9F9F9",
          minHeight: "100vh",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "2px",
          }}
        >
          {/* Commented By Madhuri.k On 10-04-2025 */}

          {/* <button
          onClick={toggleDraggable}
          title={isDraggable ? "Lock layout" : "Unlock layout"} // Tooltip text
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "15px",
            color: "#0078d4",
            marginRight: "10px",
          }}
        >
          {isDraggable ? <FaUnlock /> : <FaLock />}
        </button>
        <button
          onClick={resetLayout}
          title="Reset layout" // Tooltip text
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "15px",
            color: "#0078d4",
            marginRight: "10px",
          }}
        >
          <FaRandom />
        </button> */}
          <button
            onClick={() => {
              setRefresh(!refrsh);
              toast.success("Page refreshed successfully !!");
            }}
            title="Refresh data" // Tooltip text
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "15px",
              color: "#0078d4",
              marginRight: "10px",
            }}
          >
            <FaSync />
          </button>
          {/* Uncomment if you want to include the screenshot button */}
          {/* <button
    onClick={handleScreenshot}
    title="Take screenshot" // Tooltip text
    style={{
      background: "none",
      border: "none",
      cursor: "pointer",
      fontSize: "15px",
      color: "#0078d4"
    }}
  >
    <FaCamera />
  </button> */}
        </div>

        <ResponsiveGridLayout
          className="layout"
          layouts={{ lg: layout }}
          breakpoints={{ lg: 1200 }}
          cols={{ lg: 4 }}
          rowHeight={150}
          width={1200}
          isDraggable={isDraggable}
          isResizable={isDraggable}
        >
          {/* Commented and Code Added By Madhuri.K on 22-04-2025 */}
          {/* <div key="profile" style={{ backgroundColor: "#fff", padding: "10px" }}>
          <ProfileCard usermessage={usermessage} />
        </div>
        <div
          key="statistics"
          style={{ backgroundColor: "#fff", padding: "10px" }}
        >
          <StatisticsCard userProfileData={userProfileData} />
        </div> */}
          <div key="profile" className="section-card">
            <ProfileCard usermessage={usermessage} />
          </div>

          <div key="statistics" className="section-card">
            <StatisticsCard userProfileData={userProfileData} />
          </div>

          <div key="alert" style={{ backgroundColor: "#fff", padding: "10px" }}>
            <AlertNotification alertNot={alertNot} />
          </div>
          <div
            key="timeline"
            style={{ backgroundColor: "#fff", padding: "10px" }}
          >
            <MyTimeline
              mTimeline={mTimeline}
              prevMonth={prevMonth}
              prevYear={prevYear}
              setPrevMonth={setPrevMonth}
              setPrevYear={setPrevYear}
            />
          </div>
          <div key="quick" style={{ backgroundColor: "#fff", padding: "10px" }}>
            <QuickInbox qinbox={qinbox} />
          </div>
          <div key="today" style={{ backgroundColor: "#fff", padding: "10px" }}>
            <TodayPriority tPriority={tPriority} />
          </div>
        </ResponsiveGridLayout>
      </div>
    </>
  );
};

export default Dashboard;
