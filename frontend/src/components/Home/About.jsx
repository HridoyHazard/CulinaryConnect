import {
  Box,
  Button,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowForwardRounded,
  EcoOutlined,
  LocalFireDepartmentOutlined,
  WineBarOutlined,
} from "../Icons";
import { Link as RouterLink } from "react-router-dom";
import aboutImage from "../../assets/images/about-image.jpg";

const highlights = [
  {
    icon: <EcoOutlined />,
    title: "Seasonal produce",
    copy: "Menus move with the market, so every plate tastes like right now.",
  },
  {
    icon: <LocalFireDepartmentOutlined />,
    title: "Open kitchen",
    copy: "Simple techniques, confident flavours, and nothing that needs hiding.",
  },
  {
    icon: <WineBarOutlined />,
    title: "Thoughtful pairings",
    copy: "Drinks chosen to lift each dish, from bright sodas to easy reds.",
  },
];

const About = () => (
  <Box component="section" id="our-story" className="story-section">
    <Container maxWidth="lg">
      <Box className="story-grid">
        <Box className="story-visual">
          <Box className="story-frame" aria-hidden="true" />
          <img
            src={aboutImage}
            alt="A warmly lit dining room set for dinner"
            loading="lazy"
            decoding="async"
          />
          <Box className="story-note">
            <Typography component="span" className="story-note-number">
              01
            </Typography>
            <Typography component="span">
              Cooked to order
              <br />
              served with care
            </Typography>
          </Box>
        </Box>

        <Box className="story-copy">
          <Typography className="section-kicker">Our kitchen</Typography>
          <Typography component="h2" className="section-title">
            Cooked with care.
            <br />
            Served with a little theatre.
          </Typography>
          <Typography className="section-lead">
            Culinary Connect is built around a simple idea: a great meal should
            feel effortless. We keep the ingredients honest, the cooking
            precise, and the welcome warm from the first bite to the last.
          </Typography>

          <Stack spacing={2.25} sx={{ mt: 4 }}>
            {highlights.map((item) => (
              <Box key={item.title} className="story-highlight">
                <Box className="story-icon" aria-hidden="true">
                  {item.icon}
                </Box>
                <Box>
                  <Typography fontWeight={800} fontSize="0.96rem">
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                    {item.copy}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>

          <Button
            component={RouterLink}
            to="/menu"
            endIcon={<ArrowForwardRounded />}
            sx={{ mt: 3.5, px: 0 }}
          >
            See what is cooking
          </Button>
        </Box>
      </Box>
    </Container>
  </Box>
);

export default About;
