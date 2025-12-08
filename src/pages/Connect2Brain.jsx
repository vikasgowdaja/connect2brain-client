import React from "react";
import { Box, Typography, Grid, Card, CardContent, Chip } from "@mui/material";
import c2fLogo from "../assets/C2F.png";

const techDomains = [
  "Cloud Platforms & DevOps",
  "Generative AI & Machine Learning",
  "Full Stack Development",
  "Product Engineering",
  "Data Analytics & Visualization",
  "Mobile App Development",
  "Cybersecurity Operations",
  "Testing & Quality Engineering",
];

const nonTechDomains = [
  "Business Communication",
  "Leadership Foundations",
  "Career Launchpad",
  "Enterprise Sales",
  "Human Resources Excellence",
  "Finance for Non-Finance",
  "Design Thinking",
];

const valuePillStyle = {
  backgroundColor: "rgba(236,0,140,0.08)",
  border: "1px solid rgba(236,0,140,0.25)",
  borderRadius: "999px",
  padding: "8px 16px",
  color: "#d6007a",
  fontWeight: 600,
  letterSpacing: "0.3px",
};

const ecosystemCardStyle = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  height: "100%",
  minHeight: { xs: 240, md: 260 },
  padding: "28px 24px",
  borderRadius: "18px",
  border: "1px solid rgba(236,0,140,0.15)",
  backgroundColor: "#fff",
};

export default function Connect2Brain() {
  return (
    <Box sx={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" }}>
      <Box sx={{ textAlign: "center", marginBottom: "56px" }}>
        <Box
          component="img"
          src={c2fLogo}
          alt="Connect2Future logo"
          sx={{
            width: { xs: "180px", md: "220px" },
            mb: 2,
            filter: "drop-shadow(0 6px 18px rgba(236,0,140,0.25))",
          }}
        />
        <Typography
          variant="h6"
          sx={{
            color: "#666",
            fontWeight: 500,
            letterSpacing: "0.4px",
          }}
        >
          The assessment & exam arm of Connect2Future
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "#8c8c8c",
            maxWidth: "720px",
            margin: "16px auto 0",
            lineHeight: 1.7,
          }}
        >
          Built on the Connect2EdTech domain, Connect2Brain helps colleges and
          corporates run large scale technical and non-technical assessments,
          proctored exams, and job-readiness evaluations with zero friction.
        </Typography>
      </Box>

      <Box
        sx={{
          marginBottom: "56px",
          background:
            "linear-gradient(135deg, rgba(236,0,140,0.12) 0%, rgba(255,143,203,0.06) 100%)",
          borderRadius: "20px",
          padding: { xs: "32px", md: "40px" },
        }}
      >
        <Typography
          variant="h4"
          sx={{
            color: "#d6007a",
            textAlign: "center",
            fontWeight: 700,
            marginBottom: "24px",
          }}
        >
          The Connect2Future Ecosystem
        </Typography>
        <Grid container spacing={3} alignItems="stretch">
          <Grid item xs={12} md={4}>
            <Card
              elevation={0}
              sx={ecosystemCardStyle}
            >
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Connect2Future
                </Typography>
                <Typography variant="caption" sx={valuePillStyle}>
                  Corporate Skilling & Talent Academy
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ marginTop: "16px", color: "#5f5f5f", lineHeight: 1.7 }}
                >
                  Our parent organisation that curates career accelerators,
                  corporate bridge programs, and talent incubation journeys for
                  emerging professionals.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card
              elevation={0}
              sx={ecosystemCardStyle}
            >
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Connect2EdTech
                </Typography>
                <Typography variant="caption" sx={valuePillStyle}>
                  Learning & Delivery Platform
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ marginTop: "16px", color: "#5f5f5f", lineHeight: 1.7 }}
                >
                  The digital backbone for immersive learning, live cohorts,
                  mentorship, and placement readiness across technical and
                  professional skills.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card
              elevation={0}
              sx={ecosystemCardStyle}
            >
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Connect2Brain
                </Typography>
                <Typography variant="caption" sx={valuePillStyle}>
                  Assessment & Exam Platform
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ marginTop: "16px", color: "#5f5f5f", lineHeight: 1.7 }}
                >
                  A secure, full-stack assessment engine for aptitude, coding,
                  behavioural, and domain-specific evaluations with advanced
                  proctoring.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={4} sx={{ marginBottom: "48px" }}>
        <Grid item xs={12} md={6}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "18px",
              border: "1px solid rgba(0,0,0,0.08)",
              padding: "32px 26px",
              height: "100%",
            }}
          >
            <CardContent sx={{ padding: 0 }}>
              <Typography
                variant="h5"
                sx={{ color: "#d6007a", fontWeight: 700, marginBottom: "18px" }}
              >
                What We Train Students For
              </Typography>
              <Typography variant="body2" sx={{ color: "#5d5d5d", mb: 3 }}>
                Career tracks designed to fast-track placements across product
                and service companies.
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                {techDomains.map((domain) => (
                  <Chip
                    key={domain}
                    label={domain}
                    sx={{
                      backgroundColor: "rgba(236,0,140,0.12)",
                      color: "#d6007a",
                      fontWeight: 600,
                    }}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "18px",
              border: "1px solid rgba(0,0,0,0.08)",
              padding: "32px 26px",
              height: "100%",
            }}
          >
            <CardContent sx={{ padding: 0 }}>
              <Typography
                variant="h5"
                sx={{ color: "#009688", fontWeight: 700, marginBottom: "18px" }}
              >
                Professional & Career Enablement
              </Typography>
              <Typography variant="body2" sx={{ color: "#5d5d5d", mb: 3 }}>
                Foundational modules that sharpen confidence, communication,
                leadership, and workplace readiness.
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                {nonTechDomains.map((domain) => (
                  <Chip
                    key={domain}
                    label={domain}
                    sx={{
                      backgroundColor: "rgba(0,150,136,0.12)",
                      color: "#00796b",
                      fontWeight: 600,
                    }}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box
        sx={{
          backgroundColor: "#f9fafc",
          borderRadius: "18px",
          padding: { xs: "28px", md: "36px" },
          marginBottom: "48px",
        }}
      >
        <Typography
          variant="h4"
          sx={{ textAlign: "center", fontWeight: 700, color: "#333", mb: "24px" }}
        >
          Why Connect2Brain Works For Institutions
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              🔐 Secure, Proctored Exams
            </Typography>
            <Typography variant="body2" sx={{ color: "#666", mt: 1.2 }}>
              AI-enabled web proctoring, multi-device monitoring, and instant
              anomaly flagging keep integrity intact.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              ⚙️ Customised Workflows
            </Typography>
            <Typography variant="body2" sx={{ color: "#666", mt: 1.2 }}>
              Build sectional timers, negative marking, adaptive question banks,
              and auto-evaluation without writing code.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              📈 Placement Analytics
            </Typography>
            <Typography variant="body2" sx={{ color: "#666", mt: 1.2 }}>
              Identify top performers, track skill gaps, and publish placement
              readiness dashboards in real time.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              🤝 Seamless Support
            </Typography>
            <Typography variant="body2" sx={{ color: "#666", mt: 1.2 }}>
              Dedicated success managers ensure every assessment drive runs on
              schedule with zero surprises.
            </Typography>
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ textAlign: "center" }}>
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, color: "#333", marginBottom: "16px" }}
        >
          Let’s Build Future-Ready Talent Together
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: "#666", maxWidth: "640px", margin: "0 auto 24px" }}
        >
          From campus hiring to internal upskilling, Connect2Future and
          Connect2EdTech deliver the learning. Connect2Brain validates outcomes
          with assessments that matter.
        </Typography>
        <Typography
          variant="h6"
          sx={{ color: "#ec008c", fontWeight: 700, letterSpacing: "0.4px" }}
        >
          📩 Reach the Connect2Future team to schedule a product walk-through.
        </Typography>
      </Box>
    </Box>
  );
}
