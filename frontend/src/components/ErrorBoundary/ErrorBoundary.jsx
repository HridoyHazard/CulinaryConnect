import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unexpected application error", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: "70vh",
            display: "grid",
            placeItems: "center",
            padding: 24,
            textAlign: "center",
          }}
        >
          <div style={{ maxWidth: 520 }}>
            <p className="section-kicker">Something went wrong</p>
            <h1 className="section-title">We dropped a plate.</h1>
            <p className="section-lead" style={{ marginInline: "auto" }}>
              The page hit an unexpected error. Refresh to try again, or head
              back to the home page.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign("/")}
              style={{
                marginTop: 24,
                minHeight: 48,
                padding: "0 24px",
                border: 0,
                borderRadius: 10,
                background: "#9b3b2b",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Return home
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
