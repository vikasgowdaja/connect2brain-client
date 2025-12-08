import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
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
import { CollegeNameAPI } from "../Api";
import Swal from "sweetalert2";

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

export default function AddCollege() {
    const [collegeName, setCollegeName] = useState("");
    const [collegeCode, setCollegeCode] = useState("");
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingColleges, setFetchingColleges] = useState(false);

    const fetchColleges = useCallback(async () => {
        try {
            setFetchingColleges(true);
            const response = await CollegeNameAPI.CollegeName().getAllCollegesNames();

            const rawData = response?.data;
            const payload = Array.isArray(rawData)
                ? rawData
                : rawData?.data
                    ? (Array.isArray(rawData.data) ? rawData.data : [rawData.data])
                    : [];

            setColleges(payload);
        } catch (error) {
            console.error("Error fetching colleges:", error);
            Swal.fire({
                title: "Error!",
                text: "Failed to load colleges. Please try again.",
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
            setColleges([]);
        } finally {
            setFetchingColleges(false);
        }
    }, []);

    useEffect(() => {
        fetchColleges();
    }, [fetchColleges]);

    const handleAddCollege = async () => {
        if (!collegeName.trim()) {
            Swal.fire({
                title: "Warning!",
                text: "Please enter a college name",
                icon: "warning",
                confirmButtonColor: "#ec008c",
            });
            return;
        }

        try {
            setLoading(true);
            const response = await CollegeNameAPI.CollegeName().createCollege({
                collegeName: collegeName.trim(),
                collegeCode: collegeCode.trim(),
            });
            console.log(response);
            if (response.data) {
                Swal.fire({
                    title: "Success!",
                    text: "College added successfully",
                    icon: "success",
                    confirmButtonColor: "#ec008c",
                    timer: 2000,
                    timerProgressBar: true,
                });

                setCollegeName("");
                setCollegeCode("");

                await fetchColleges();
            }
        } catch (error) {
            console.error("Error adding college:", error);
            const errorMessage = error.response?.data?.message ||
                error.response?.data?.error ||
                "Failed to add college. Please try again.";
            Swal.fire({
                title: "Error!",
                text: errorMessage,
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ padding: { xs: "16px", md: "24px" } }}>
            <Typography
                variant="h4"
                sx={{ mb: 3, color: "#ec008c", fontWeight: "bold" }}
            >
                Add College
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    alignItems: { xs: "stretch", sm: "flex-end" },
                    gap: 2,
                    mb: 4,
                }}
            >
                <TextField
                    label="College Name"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value.toUpperCase())}
                    placeholder="Enter college name"
                    sx={{
                        ...textFieldStyle,
                        width: { xs: "100%", sm: "100%", md: "100%", lg: 500 },
                        maxWidth: { xs: "100%", lg: 520 },
                    }}
                    onKeyPress={(e) => {
                        if (e.key === "Enter" && !loading) {
                            handleAddCollege();
                        }
                    }}
                />

                <TextField
                    label="College Code"
                    value={collegeCode}
                    onChange={(e) => setCollegeCode(e.target.value.toUpperCase())}
                    placeholder="Enter college code"
                    sx={{
                        ...textFieldStyle,
                        width: { xs: "100%", sm: "100%", md: "100%", lg: 300 },
                        maxWidth: { xs: "100%", lg: 320 },
                    }}
                    onKeyPress={(e) => {
                        if (e.key === "Enter" && !loading) {
                            handleAddCollege();
                        }
                    }}
                />

                <Button
                    variant="contained"
                    onClick={handleAddCollege}
                    disabled={!collegeName.trim() || loading}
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
                    {loading ? (
                        <>
                            <CircularProgress size={20} sx={{ mr: 1, color: "#fff" }} />
                            Adding...
                        </>
                    ) : (
                        "Add College"
                    )}
                </Button>
            </Box>

            <Box sx={{ mt: 3 }}>
                {fetchingColleges ? (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            py: 4,
                        }}
                    >
                        <CircularProgress sx={{ color: "#ec008c" }} />
                    </Box>
                ) : colleges.length > 0 ? (
                    <TableContainer component={Paper} sx={{ borderRadius: "12px" }}>
                        <Table sx={{ minWidth: 650 }} aria-label="colleges table">
                            <TableHead>
                                <TableRow sx={{ backgroundColor: "#ec008c" }}>
                                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                                        Sl. No
                                    </TableCell>
                                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                                        College Name
                                    </TableCell>
                                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                                        College Code
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {colleges.map((college, index) => (
                                    <TableRow
                                        key={college.college_id || college.id || index}
                                        sx={{
                                            "&:nth-of-type(odd)": { backgroundColor: "#f5f5f5" },
                                            "&:hover": { backgroundColor: "#e8d5f2", cursor: "pointer" },
                                        }}
                                    >
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {college.college_name || college.name || "—"}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {college.college_code || college.code || "—"}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <Alert severity="info" sx={{ borderRadius: "12px" }}>
                        No colleges found. Add a college to get started.
                    </Alert>
                )}
            </Box>
        </Box>
    );
}
