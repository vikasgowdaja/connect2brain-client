import React, { useState } from "react";
import { Box, Typography, Grid, TextField, Button } from "@mui/material";
import { SnippetFolder, Try } from "@mui/icons-material";

const textFiledStyle = {
  width: "100%",
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "black", borderWidth: "1.5px" },
  },
  "& .MuiInputLabel-root": {
    color: "black",
    "&.Mui-focused": {
      transform: "translate(14px, -10px)",
    },
  },
  "& input": {
    height: "15px",
    display: "flex",
    alignItems: "center",
    fontSize: 12,
    fontWeight: "bold",
  },
  "& label": {
    height: "14px",
    display: "flex",
    alignItems: "center",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: "-1px",
  },
};

export default function Announcement() {
  const handleClear = () => {
    try {
      setFormData({
        name: "",
        email: "",
        contact: "",
      });
    } catch (error) {}
  };
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    contact: "",
  });

  const handleFieldChange = (fieldName, value) => {
    if (fieldName === "name" && value) {
      setFormData((prevData) => ({
        ...prevData,
        name: value,
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        name: "",
      }));
    } else if (fieldName === "name" && !value) {
      setFormData((prevData) => ({
        ...prevData,
        name: "",
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        name: "",
      }));
    }

    if (fieldName === "email" && value) {
      setFormData((prevData) => ({
        ...prevData,
        email: value,
      }));
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        setErrors((prev) => ({
          ...prev,
          email: "Enter a valid email address",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          email: "",
        }));
      }
    } else if (fieldName === "email" && !value) {
      setFormData((prevData) => ({
        ...prevData,
        email: "",
      }));
      setErrors((prev) => ({
        ...prev,
        email: "",
      }));
    }

    if (fieldName === "contact" && value) {
      setFormData((prevData) => ({
        ...prevData,
        contact: value,
      }));
      if (value.length !== 11) {
        setErrors((prev) => ({
          ...prev,
          contact: "Enter a valid 10-digit number",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          contact: "",
        }));
      }
    } else if (fieldName === "contact" && !value) {
      setFormData((prevData) => ({
        ...prevData,
        contact: "",
      }));
      setErrors((prev) => ({
        ...prev,
        contact: "",
      }));
    }
  };

  const validation = () => {
    const errors = {};
    if (formData.name === "") {
      errors.name = "Name is required";
    }
    if (formData.email === "") {
      errors.email = "Email is required";
    }
    if (formData.contact === "") {
      errors.contact = "Contact is required";
    }

    return errors;
  };

  const handleSave = async () => {
    const validationErrors = validation();
    setErrors(validationErrors);
    const hasErrors = Object.values(validationErrors).some(
      (error) => error !== null && error !== "" && error !== undefined
    );
    if (!hasErrors) {
      localStorage.setItem("Navigation_state", true);

      try {
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <Box>
      <Grid container spacing={2}>
        <Grid
          size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
          sx={{ textAlign: "start" }}
        >
          <Typography variant="h3">Announcement</Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Name"
            value={formData.name}
            onChange={(e) =>
              handleFieldChange("name", e.target.value.toUpperCase())
            }
            error={errors.name}
            helperText={errors.name}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Email"
            value={formData.email}
            onChange={(e) =>
              handleFieldChange("email", e.target.value.toUpperCase())
            }
            error={errors.email}
            helperText={errors.email}
          /> 
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Contact"
            value={formData.contact}
            type="number"
            onChange={(e) =>
              handleFieldChange("contact", e.target.value.toUpperCase())
            }
            error={errors.contact}
            helperText={errors.contact}
          />
        </Grid>
        <Grid
          size={{ xs: 12, sm: 12, md: 12, lg: 12 }}
          sx={{ textAlign: "end" }}
        >
          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
          <Button
            variant="outlined"
            sx={{ marginLeft: "10px" }}
            onClick={handleClear}
          >
            Clear
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
}
