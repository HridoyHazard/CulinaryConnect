import { Box, CircularProgress, Typography } from "@mui/material";

const Loader = ({ label = "Preparing your table…" }) => (
  <Box
    role="status"
    aria-live="polite"
    sx={{
      minHeight: "42vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 1.5,
      px: 2,
      textAlign: "center",
    }}
  >
    <CircularProgress size={34} thickness={4} aria-hidden="true" />
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
  </Box>
);

export default Loader;
