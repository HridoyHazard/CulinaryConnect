import Footer from "../components/Footer/Footer";
import NavBar from "../components/Header/NavBar";
import PageRoutes from "./PageRoutes";

const Layout = () => (
  <>
    <a href="#main-content" className="skip-link">
      Skip to main content
    </a>
    <NavBar />
    <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
      <PageRoutes />
    </main>
    <Footer />
  </>
);

export default Layout;
