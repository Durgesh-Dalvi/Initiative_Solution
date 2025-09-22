import React from "react";
import logo from "../../../../assets/img/Ini_Logo_1.png";

// Simple Security Icon
const SecurityIcon = () => (
  <svg width="64" height="64" viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="45" fill="#fee2e2" stroke="#fecaca" strokeWidth="2"/>
    <path d="M35 45h30v25c0 5-5 10-15 10s-15-5-15-10V45z" fill="#dc2626"/>
    <path d="M40 45V35c0-5 5-10 10-10s10 5 10 10v10" stroke="#dc2626" strokeWidth="3" fill="none"/>
    <circle cx="50" cy="60" r="3" fill="#ffffff"/>
  </svg>
);

const UnauthorizedPageMb = () => {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(to top, rgb(43, 86, 165), rgb(35, 109, 183), rgb(34, 131, 200), rgb(46, 154, 214), rgb(66, 176, 227))",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1rem",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      
      <div style={{
        width: "100%",
        maxWidth: "380px",
        margin: "0 auto"
      }}>
        
        {/* Main Content Card */}
        <div style={{
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          borderRadius: "24px",
          padding: "20px 24px",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
          textAlign: "center",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          position: "relative",
          overflow: "hidden"
        }}>
          
          {/* Background decoration */}
          <div style={{
            position: "absolute",
            top: "-50px",
            right: "-50px",
            width: "100px",
            height: "100px",
            background: "linear-gradient(45deg,rgb(10, 93, 218),rgb(22, 152, 177))",
            borderRadius: "50%",
            opacity: "0.1"
          }}></div>
          
          {/* Icon */}
          <div style={{ marginBottom: "24px" }}>
            <SecurityIcon />
          </div>
          
          {/* Title */}
          <h1 style={{
            fontSize: "24px",
            fontWeight: "700",
            color: "#1f2937",
            marginBottom: "12px",
            lineHeight: "1.2"
          }}>
            Access Denied
          </h1>
          
          {/* Subtitle */}
          <p style={{
            fontSize: "16px",
            color: "#6b7280",
            marginBottom: "8px",
            fontWeight: "500"
          }}>
            Permission Required
          </p>
          
          {/* Description */}
          <p style={{
            fontSize: "14px",
            color: "#9ca3af",
            lineHeight: "1.5",
            marginBottom: "32px"
          }}>
            You don't have the necessary permissions to access this application.
          </p>
          
          {/* Contact Section */}
          <div style={{
            backgroundColor: "#fef3c7",
            border: "2px solid #fbbf24",
            borderRadius: "16px",
            padding: "20px",
            marginBottom: "24px"
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "8px"
            }}>
              <span style={{
                fontSize: "20px",
                marginRight: "8px"
              }}>📞</span>
              <span style={{
                fontSize: "16px",
                fontWeight: "600",
                color: "#92400e"
              }}>
                Contact Required
              </span>
            </div>
            <p style={{
              fontSize: "13px",
              color: "#a16207",
              margin: "0",
              lineHeight: "1.4"
            }}>
              Please reach out to your Whizible Administrator for access approval
            </p>
          </div>
        </div>
        
        {/* Logo Section */}
  
      </div>
      
      {/* Add keyframe animation */}
      <style>{`
        @keyframes shine {
          0% { left: -100%; }
          100% { left: 100%; }
        }
        
        @media (max-width: 480px) {
          body { font-size: 14px; }
        }
        
        @media (min-width: 481px) and (max-width: 768px) {
          body { font-size: 16px; }
        }
      `}</style>
    </div>
  );
};

export default UnauthorizedPageMb;