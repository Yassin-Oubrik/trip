import React from "react";

class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("GlobalErrorBoundary caught:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    try {
      window.location.href = "/";
    } catch {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            fontFamily: "'Outfit', 'Poppins', sans-serif",
            background: "var(--background, #0a0a0a)",
            color: "var(--foreground, #fafafa)",
          }}
        >
          <div
            style={{
              maxWidth: "480px",
              width: "100%",
              textAlign: "center",
              padding: "2.5rem",
              borderRadius: "1.5rem",
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.05)",
              backdropFilter: "blur(24px)",
            }}
          >
            <div
              style={{
                fontSize: "3rem",
                marginBottom: "1rem",
                opacity: 0.6,
              }}
            >
              ⚠️
            </div>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 600,
                marginBottom: "0.75rem",
              }}
            >
              Something went wrong
            </h1>
            <p
              style={{
                fontSize: "0.875rem",
                opacity: 0.6,
                marginBottom: "1.5rem",
                lineHeight: 1.5,
              }}
            >
              AMUDUX ran into an unexpected error. Your data is safe — click
              below to return home.
            </p>
            <button
              onClick={this.handleReset}
              style={{
                padding: "0.75rem 2rem",
                borderRadius: "999px",
                border: "none",
                background: "hsl(0 0% 98%)",
                color: "hsl(0 0% 9%)",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              Return Home
            </button>
            {this.state.error?.message && (
              <p
                style={{
                  marginTop: "1.25rem",
                  fontSize: "0.75rem",
                  opacity: 0.35,
                  fontFamily: "monospace",
                  wordBreak: "break-word",
                }}
              >
                {this.state.error.message}
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default GlobalErrorBoundary;
