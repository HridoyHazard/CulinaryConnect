import { Box, Container, Typography } from "@mui/material";
import authImage from "../assets/images/hero-slider-3.jpg";
import "./auth.css";

const AuthLayout = ({ eyebrow, title, description, children }) => (
  <Box component="section" className="auth-page">
    <Container maxWidth="lg">
      <Box className="auth-shell">
        <Box className="auth-visual">
          <img src={authImage} alt="" aria-hidden="true" decoding="async" />
          <Box className="auth-visual-overlay" />
          <Box className="auth-visual-content">
            <Typography className="auth-visual-kicker">
              Culinary Connect
            </Typography>
            <Typography component="blockquote" className="auth-quote">
              “The best meals are the ones you keep talking about on the way
              home.”
            </Typography>
            <Typography className="auth-quote-note">
              Seasonal plates · Thoughtful drinks · Easy reservations
            </Typography>
          </Box>
        </Box>

        <Box className="auth-form-panel">
          <Typography className="section-kicker">{eyebrow}</Typography>
          <Typography component="h1" className="auth-title">
            {title}
          </Typography>
          <Typography className="auth-description">{description}</Typography>
          {children}
        </Box>
      </Box>
    </Container>
  </Box>
);

export default AuthLayout;
