import React from "react";
import { PrimaryButton, Dropdown, DatePicker } from "@fluentui/react";

const DetailsContentForm = ({
  fields,
  initialValues = {},
  onChange,
  onSubmit,
  loading = false,
  columns = 1,
  singleFieldAlign = 'start',
  hideSaveButton = false,
  // Added by Gauri for Role Access on 01 Sep 2025
  canAdd,   
  canEdit,  
  isEdit = false,
}) => {
  const [form, setForm] = React.useState(initialValues);
  const [hasSubmitted, setHasSubmitted] = React.useState(false);

  React.useEffect(() => {
    if (!hasSubmitted) {
      // Apply customRender functions to initial values if they exist
      const processedInitialValues = {};
      Object.keys(initialValues).forEach(key => {
        const field = fields.find(f => f.name === key);
        if (field && field.customRender) {
          console.log(`Processing field ${key} with customRender, original value:`, initialValues[key]);
          processedInitialValues[key] = field.customRender(initialValues[key]);
          console.log(`Processed value for ${key}:`, processedInitialValues[key]);
        } else {
          processedInitialValues[key] = initialValues[key];
        }
      });
      console.log("Final processed initial values:", processedInitialValues);
      setForm(processedInitialValues);
    }
  }, [initialValues, hasSubmitted, fields]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const updatedForm = { 
      ...form, 
      [name]: type === 'checkbox' ? checked : value 
    };
    setForm(updatedForm);
    onChange && onChange(updatedForm);
  };

  const handleDateChange = (date, fieldName) => {
    const updatedForm = { ...form, [fieldName]: date };
    setForm(updatedForm);
    onChange && onChange(updatedForm);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setHasSubmitted(true);
    console.log(" Form submitted with data →", form);
    onSubmit && onSubmit({ ...form });
  };
  
  const isSingleField = fields.length === 1;
  const useTwoCols = !isSingleField && columns === 2;
  const justify = isSingleField
    ? (singleFieldAlign === 'start' ? 'flex-start' : 'center')
    : 'flex-start';

  // Added by Gauri for Role Access on 01 Sep 2025
  const canShowSave = (!isEdit && canAdd) || (isEdit && canEdit);

  return (
    <form onSubmit={handleSubmit}>
      {/* Header with Save/Cancel buttons and Mandatory text */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "flex-start",
        marginBottom: "20px"
      }}>
        {/* Left side - empty for now, can be used for title or other content */}
        <div></div>
        
        {/* Right side - Buttons and Mandatory text */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          {/* Save and Cancel buttons */}
          {canShowSave && (
            <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
              <PrimaryButton 
                type="submit" 
                disabled={loading} 
                style={{ 
                  padding: "8px 24px",
                  backgroundColor: "#0078d4",
                  border: "none",
                  borderRadius: "2px"
                }}
              >
                Save
              </PrimaryButton>
        
            </div>
          )}
          
          {/* Mandatory text */}
          <div style={{ fontSize: "12px", color: "#666" }}>
            (<span style={{ color: "red" }}>*</span> Mandatory)
          </div>
        </div>
      </div>
    
      {/* Form fields in 2-column layout */}
      <div
        style={{
          display: "flex",
          gap: 24,
          flexWrap: useTwoCols ? "wrap" : "nowrap",
          justifyContent: justify,
        }}
      >
        {fields.map((field) => (
          <div
            key={field.name}
            style={{
              boxSizing: "border-box",
              marginBottom: 16,
              ...(isSingleField
                ? { flex: "0 0 300px", width: 300, maxWidth: 300 }
                : useTwoCols
                ? { flex: "1 0 calc(50% - 12px)", maxWidth: "calc(50% - 12px)" }
                : { flex: 1, width: "auto" }),
            }}
          >
            <label style={{ 
              display: "block", 
              marginBottom: "5px",
              fontWeight: "400",
              fontSize: "14px",
              color: "#323130"
            }}>
              {field.label}
              {field.required && <span style={{ color: "red" }}> *</span>}
            </label>
            {field.type === "textarea" ? (
              <textarea
                name={field.name}
                value={form[field.name] || ""}
                onChange={handleChange}
                placeholder={field.placeholder}
                required={field.required}
                maxLength={field.maxLength}
                onInput={field.onInput}
                style={{ 
                  width: "100%", 
                  minHeight: 60,
                  padding: "5px 12px",
                  border: "1px solid #8a8886",
                  borderRadius: "2px",
                  fontSize: "14px"
                }}
              />
            ) : field.type === "checkbox" ? (
              <input
                type="checkbox"
                name={field.name}
                checked={form[field.name] || false}
                onChange={handleChange}
                style={{ marginRight: 8 }}
              />
            ) : field.type === "dropdown" ? (
              <Dropdown
                placeholder={field.placeholder}
                options={field.options || []}
                selectedKey={form[field.name] || null}
                onChange={(e, option) => {
                  const updatedForm = { ...form, [field.name]: option.key };
                  setForm(updatedForm);
                  onChange && onChange(updatedForm);
                }}
                styles={{ 
                  dropdown: { 
                    width: "100%",
                    minHeight: "32px"
                  }
                }}
              />
            ) : field.type === "date" ? (
              <DatePicker
                placeholder={field.placeholder}
                value={form[field.name]}
                onSelectDate={(date) => handleDateChange(date, field.name)}
                styles={{ root: { width: "100%" } }}
              />
            ) : (
              <input
                type={field.type || "text"}
                name={field.name}
                value={form[field.name] || ""}
                onChange={handleChange}
                placeholder={field.placeholder}
                required={field.required}
                maxLength={field.maxLength}
                onInput={field.onInput}
                disabled={field.disabled}
                readOnly={field.readonly}
                style={{ 
                  width: "100%",
                  padding: "5px 12px",
                  border: "1px solid #8a8886",
                  borderRadius: "2px",
                  fontSize: "14px",
                  minHeight: "32px",
                  boxSizing: "border-box"
                }}
              />
            )}
          </div>
        ))}
      </div>
    </form>
  );
};

export default DetailsContentForm;
