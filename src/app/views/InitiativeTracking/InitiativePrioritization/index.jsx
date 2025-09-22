import React, { useState, useEffect, useContext, createContext } from "react";
import { Nav } from "react-bootstrap";
import PrioritizationTable from "./PrioritizationTable";
import Parameter from "./Parameter/Parameter";
import tagMappings from "app/TagNames/tag";
import useGetViewOptions from "app/hooks/useGetViewOptions";

// Create Permission Context
const PermissionContext = createContext();

// Custom hook to use Permission Context
export const usePermissions = () => {
  const context = useContext(PermissionContext);
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
};

// Permission Provider Component
const PermissionProvider = ({ children, permissions }) => {
  return (
    <PermissionContext.Provider value={permissions}>
      {children}
    </PermissionContext.Provider>
  );
};

const InitiativePrioritization = () => {
  const [activeTab, setActiveTab] = useState("ready-for-conversion");

  const tagId = tagMappings["Initiative Prioritization"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission =
    getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const permissions = {
    canAdd,
    canEdit,
    canDelete,
    canView,
    hasAnyPermission
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
        <PermissionProvider permissions={permissions}>
    <div className="p-3">
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <>
            <Nav variant="tabs" activeKey={activeTab}>
              <Nav.Item>
                <Nav.Link
                  eventKey="ready-for-conversion"
                  onClick={() => handleTabChange("ready-for-conversion")}
                >
                  Ready for Conversion
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  eventKey="in-pipeline"
                  onClick={() => handleTabChange("in-pipeline")}
                >
                  In Pipeline
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  eventKey="parameter-view"
                  onClick={() => handleTabChange("parameter-view")}
                >
                  Parameter View
                </Nav.Link>
              </Nav.Item>
            </Nav>
            <div className="row mt-2"></div>
          </>
          <div className="mt-3">
            {activeTab === "parameter-view" ? (
              <Parameter />
            ) : (
              <PrioritizationTable activeTab={activeTab} />
            )}
          </div>
        </>
      )}
    </div>
    </PermissionProvider>
  );
};

export default InitiativePrioritization;
