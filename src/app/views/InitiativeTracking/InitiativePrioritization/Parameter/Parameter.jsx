import React, { useState, useEffect } from "react";
import { Nav } from "react-bootstrap";
import CostPage from "./CostPage";
import RiskPage from "./RiskPage";
import BenefitPage from "./BenefitPage";
import SchedulePage from "./SchedulePage";
import ResourcePage from "./ResourcePage";

const Parameter = () => {
  const [activeTab, setActiveTab] = useState("cost");

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "cost":
        return <CostPage />;
      case "risk":
        return <RiskPage />;
      case "benefits":
        return <BenefitPage />;
      case "schedule":
        return <SchedulePage />;
      case "resource":
        return <ResourcePage />;
      default:
        return <div>Select a Parameter</div>;
    }
  };

  return (
    <>
      <Nav variant="tabs" activeKey={activeTab}>
        <Nav.Item>
          <Nav.Link eventKey="cost" onClick={() => handleTabChange("cost")}>
            Cost
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="risk" onClick={() => handleTabChange("risk")}>
            Risk
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link
            eventKey="benefits"
            onClick={() => handleTabChange("benefits")}
          >
            Benefits
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link
            eventKey="schedule"
            onClick={() => handleTabChange("schedule")}
          >
            Schedule
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link
            eventKey="resource"
            onClick={() => handleTabChange("resource")}
          >
            Resource
          </Nav.Link>
        </Nav.Item>
      </Nav>
      {/* <div className="row mt-2"></div> */}

      <div className="mt-4">{renderTabContent()}</div>
    </>
  );
};

export default Parameter;
