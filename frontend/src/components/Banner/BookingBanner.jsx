import { Box, Button, Container, Typography } from "@mui/material";
import { ArrowForwardRounded } from "../Icons";
import { Link as RouterLink } from "react-router-dom";
import bannerImage from "../../assets/images/slider.jpg";
import "./banner.css";

const BookingBanner = () => (
  <Box component="section" className="booking-banner">
    <img
      src={bannerImage}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
    />
    <Box className="booking-banner-overlay" />
    <Container maxWidth="lg" className="booking-banner-content">
      <Typography className="section-kicker booking-banner-kicker">
        Private dinners & happy hours
      </Typography>
      <Typography component="h2" className="booking-banner-title">
        Your table is waiting.
      </Typography>
      <Typography className="booking-banner-copy">
        Pick your time, choose your table, and add a few favourites from the
        menu before you arrive.
      </Typography>
      <Button
        component={RouterLink}
        to="/information"
        variant="contained"
        size="large"
        endIcon={<ArrowForwardRounded />}
        sx={{ mt: 3 }}
      >
        Book your table
      </Button>
    </Container>
  </Box>
);

export default BookingBanner;
