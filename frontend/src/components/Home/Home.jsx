import { Box, Button, Container, Stack, Typography } from "@mui/material";
import { ArrowForwardRounded, RestaurantMenuRounded } from "../Icons";
import { Link as RouterLink } from "react-router-dom";
import heroImage from "../../assets/images/hero.jpg";
import "./homePage.css";

const Home = () => (
  <Box component="section" className="hero">
    <img
      src={heroImage}
      alt=""
      aria-hidden="true"
      className="hero-image"
      decoding="async"
    />
    <Box className="hero-overlay" />
    <Container maxWidth="lg" className="hero-inner">
      <Box className="hero-copy">
        <Typography className="hero-kicker">
          Seasonal kitchen · Warm hospitality
        </Typography>
        <Typography component="h1" className="hero-title">
          Good food. Good company.
          <Box component="em">A table worth staying for.</Box>
        </Typography>
        <Typography className="hero-lead">
          Thoughtful plates made from the best of the season, served in a room
          designed for lingering. Order ahead or reserve your spot in a few
          clicks.
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4 }}>
          <Button
            component={RouterLink}
            to="/information"
            variant="contained"
            color="primary"
            size="large"
            endIcon={<ArrowForwardRounded />}
          >
            Reserve a table
          </Button>
          <Button
            component={RouterLink}
            to="/menu"
            variant="outlined"
            size="large"
            startIcon={<RestaurantMenuRounded />}
            className="hero-secondary-button"
          >
            Explore the menu
          </Button>
        </Stack>
        <Box className="hero-notes" aria-label="Service highlights">
          <span>Seasonal plates</span>
          <span>Instant booking</span>
          <span>Dine in or order ahead</span>
        </Box>
      </Box>
    </Container>
  </Box>
);

export default Home;
