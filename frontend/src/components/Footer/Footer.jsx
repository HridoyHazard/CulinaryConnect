import { Box, Container, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { ArrowUpwardRounded } from "../Icons";
import "./footer.css";

const Footer = () => (
  <Box component="footer" className="site-footer">
    <Container maxWidth="lg">
      <Box className="footer-grid">
        <Box className="footer-brand">
          <Typography className="footer-title">Culinary Connect</Typography>
          <Typography className="footer-copy">
            Seasonal plates, thoughtful drinks, and a table ready when you are.
          </Typography>
        </Box>

        <Box>
          <Typography className="footer-heading">Explore</Typography>
          <Stack spacing={1}>
            <RouterLink to="/">Home</RouterLink>
            <RouterLink to="/menu">Menu</RouterLink>
            <RouterLink to="/tables">Tables</RouterLink>
          </Stack>
        </Box>

        <Box>
          <Typography className="footer-heading">Guests</Typography>
          <Stack spacing={1}>
            <RouterLink to="/information">Book a table</RouterLink>
            <RouterLink to="/bookings">My bookings</RouterLink>
            <RouterLink to="/cart">Your order</RouterLink>
          </Stack>
        </Box>

        <Box>
          <Typography className="footer-heading">Good to know</Typography>
          <Typography className="footer-copy">
            Open daily for lunch and dinner. Online table reservations are
            confirmed instantly.
          </Typography>
        </Box>
      </Box>

      <Box className="footer-bottom">
        <Typography variant="body2">
          © {new Date().getFullYear()} Culinary Connect. All rights reserved.
        </Typography>
        <Stack
          component="button"
          type="button"
          direction="row"
          spacing={0.75}
          alignItems="center"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="back-to-top"
        >
          <ArrowUpwardRounded fontSize="small" />
          Back to top
        </Stack>
      </Box>
    </Container>
  </Box>
);

export default Footer;
