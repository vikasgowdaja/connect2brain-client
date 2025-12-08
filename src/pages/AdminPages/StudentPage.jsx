import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Autocomplete,
  TextField,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from "@mui/material";
import Swal from "sweetalert2";
import { CollegeNameAPI, BranchNameAPI, SignUpAPI } from "../Api";

const textFieldStyle = {
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "#9c27b0", borderWidth: "1.5px" },
    "&:hover fieldset": { borderColor: "#d81b60" },
    "&.Mui-focused fieldset": { borderColor: "#ec008c" },
    borderRadius: "10px",
  },
  "& .MuiInputLabel-root": {
    color: "#9c27b0",
    "&.Mui-focused": { color: "#ec008c" },
    fontWeight: 600,
  },
  "& .MuiInputBase-input": {
    fontWeight: 600,
  },
};

export default function StudentPage() {
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [loadingColleges, setLoadingColleges] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [students, setStudents] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);

  const loadColleges = useCallback(async () => {
    try {
      setLoadingColleges(true);
      const response = await CollegeNameAPI.CollegeName().getAllCollegesNames();

      const payload = Array.isArray(response.data) ? response.data : [];
      setColleges(payload);
    } catch (error) {
      console.error("Error fetching colleges:", error);
      setColleges([]);
      Swal.fire({
        title: "Error!",
        text: "Unable to load colleges. Please try again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
    } finally {
      setLoadingColleges(false);
    }
  }, []);

  const loadBranches = useCallback(async (collegeId) => {
    if (!collegeId) {
      setBranches([]);
      return;
    }

    try {
      setLoadingBranches(true);
      const response =
        await BranchNameAPI.BranchName().getAllBranchNames(collegeId);

      const payload = Array.isArray(response.data) ? response.data : [];
      setBranches(payload);
    } catch (error) {
      console.error("Error fetching branches:", error);
      setBranches([]);
      Swal.fire({
        title: "Error!",
        text: "Unable to load branches. Please try again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
    } finally {
      setLoadingBranches(false);
    }
  }, []);

  useEffect(() => {
    loadColleges();
  }, [loadColleges]);

  const handleCollegeChange = (_event, value) => {
    setSelectedCollege(value || null);
    setSelectedBranch(null);
    setStudents([]);
    setTotalStudents(0);

    const collegeId = value?.college_id || value?.collegeId || value?.id;
    if (collegeId) {
      loadBranches(collegeId);
    } else {
      setBranches([]);
    }
  };

  const handleBranchChange = (_event, value) => {
    setSelectedBranch(value || null);
    setStudents([]);
    setTotalStudents(0);
  };

  const handleSearchStudents = async () => {
    const collegeId =
      selectedCollege?.college_id ||
      selectedCollege?.collegeId ||
      selectedCollege?.id ||
      "";
    const branchId =
      selectedBranch?.branch_id ||
      selectedBranch?.branchId ||
      selectedBranch?.id ||
      "";

    if (!collegeId && !branchId) {
      Swal.fire({
        title: "Warning!",
        text: "Please select at least a college to search.",
        icon: "warning",
        confirmButtonColor: "#ec008c",
      });
      return;
    }

    try {
      setLoadingStudents(true);
      const response = await SignUpAPI.SignUp().getFilteredUsers(
        collegeId,
        branchId
      );

      const data = response?.data;
      const payload =
        data && typeof data === "object" && "data" in data ? data.data : [];

      if (Array.isArray(payload) && payload.length > 0) {
        setStudents(payload);
        setTotalStudents(data.total || payload.length);
      } else {
        setStudents([]);
        setTotalStudents(0);
        Swal.fire({
          title: "No Students",
          text: "No students found for the selected filters.",
          icon: "info",
          confirmButtonColor: "#ec008c",
        });
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
      setTotalStudents(0);
      Swal.fire({
        title: "Error!",
        text: "Unable to fetch students. Please try again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
    } finally {
      setLoadingStudents(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString();
  };

  const getUserTypeLabel = (userTypeId) => {
    const id = Number(userTypeId);
    if (id === 2) return "Teacher";
    if (id === 3) return "Student";
    if (id === 1) return "Admin";
    return id || "—";
  };

  return (
    <Box sx={{ padding: { xs: "16px", md: "24px" } }}>
      <Typography
        variant="h4"
        sx={{ mb: 3, color: "#ec008c", fontWeight: "bold" }}
      >
        Students
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          alignItems: { xs: "stretch", md: "flex-end" },
          mb: 3,
        }}
      >
        <Autocomplete
          disablePortal
          options={colleges}
          value={selectedCollege}
          loading={loadingColleges}
          sx={{
            width: { xs: "100%", md: 320 },
          }}
          getOptionLabel={(option) =>
            option?.college_name ||
            option?.collegeName ||
            option?.name ||
            ""
          }
          onChange={handleCollegeChange}
          renderInput={(params) => (
            <TextField
              {...params}
              label="College Name"
              placeholder="Select college"
              sx={textFieldStyle}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loadingColleges ? (
                      <CircularProgress
                        color="inherit"
                        size={20}
                        sx={{ mr: 1 }}
                      />
                    ) : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
        />

        <Autocomplete
          disablePortal
          options={branches}
          value={selectedBranch}
          loading={loadingBranches}
          sx={{
            width: { xs: "100%", md: 320 },
          }}
          getOptionLabel={(option) =>
            option?.branch_name || option?.branchName || option?.name || ""
          }
          onChange={handleBranchChange}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Branch Name"
              placeholder="Select branch (optional)"
              sx={textFieldStyle}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loadingBranches ? (
                      <CircularProgress
                        color="inherit"
                        size={20}
                        sx={{ mr: 1 }}
                      />
                    ) : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
        />

        <Button
          variant="contained"
          onClick={handleSearchStudents}
          disabled={loadingStudents}
          sx={{
            px: 4,
            py: 1.5,
            backgroundColor: "#ec008c",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#d6007a" },
            "&:disabled": {
              backgroundColor: "#ccc",
              color: "#666",
            },
          }}
        >
          {loadingStudents ? "Searching..." : "Search"}
        </Button>
      </Box>

      {totalStudents > 0 && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="info" sx={{ borderRadius: "12px" }}>
            Total Students: <strong>{totalStudents}</strong>
          </Alert>
        </Box>
      )}

      {students.length > 0 && (
        <TableContainer component={Paper} sx={{ borderRadius: "12px" }}>
          <Table sx={{ minWidth: 650 }} aria-label="students table">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#ec008c" }}>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Sl. No
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Name
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Email
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Username
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Contact Number
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  User Type
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  USN
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Created At
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((student, index) => (
                <TableRow
                  key={student.users_id || index}
                  sx={{
                    "&:nth-of-type(odd)": { backgroundColor: "#f5f5f5" },
                    "&:hover": { backgroundColor: "#e8d5f2" },
                  }}
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {student.name || "—"}
                  </TableCell>
                  <TableCell>{student.email || "—"}</TableCell>
                  <TableCell>{student.username || "—"}</TableCell>
                  <TableCell>{student.contact_number || "—"}</TableCell>
                  <TableCell>{getUserTypeLabel(student.user_type_id)}</TableCell>
                  <TableCell>{student.usn_number || "—"}</TableCell>
                  <TableCell>{formatDate(student.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {!loadingStudents && students.length === 0 && (selectedCollege || selectedBranch) && (
        <Box sx={{ mt: 2 }}>
          <Alert severity="info" sx={{ borderRadius: "12px" }}>
            No students to display. Click "Search" to load students for the
            selected filters.
          </Alert>
        </Box>
      )}
    </Box>
  );
}