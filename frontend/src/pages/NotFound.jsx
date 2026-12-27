import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Stack } from "@mui/material";
import { ExploreOffOutlined } from "../components/Icons";

const NotFound = () => (
  <Box component="section" className="page">
    <Box className="surface empty-state">
      <ExploreOffOutlined />
      <h1>This page is off the menu</h1>
      <p>
        The link may have changed or the page no longer exists. Let us point
        you back to something delicious.
      </p>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
        <Button component={RouterLink} to="/" variant="contained">
          Back to home
        </Button>
        <Button component={RouterLink} to="/menu" variant="outlined">
          Browse the menu
        </Button>
      </Stack>
    </Box>
  </Box>
);

export default NotFound;
