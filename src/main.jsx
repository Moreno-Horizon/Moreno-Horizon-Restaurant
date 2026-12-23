import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("React ErrorBoundary caught:", error, errorInfo);
    this.setState({ errorInfo });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            background: "#1c1917",
            color: "#fafaf9",
            textAlign: "center",
            fontFamily: "Cairo, system-ui, sans-serif",
          }}
        >
          <img src="/logo.webp" alt="Moreno Horizon" style={{ height: 64, marginBottom: 20, objectFit: "contain" }} />
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>عذراً، حدث خطأ غير متوقع</h1>
          <p style={{ fontSize: 15, color: "#a8a29e", maxWidth: 420, marginBottom: 24 }}>
            Something went wrong. Please reload the page and try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              background: "#f59e0b",
              color: "#1c1917",
              border: "none",
              borderRadius: 9999,
              padding: "12px 28px",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            إعادة تحميل الصفحة / Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW registration failed:', err));
  });
}
