import { useNavigate } from "react-router-dom";
import "./NotFound.css";

export default function NotFound() {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate("/dashboard");
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <div className="not-found-illustration">
          <div className="not-found-404">404</div>
          <div className="not-found-icon">🔍</div>
        </div>

        <div className="not-found-text">
          <h1 className="not-found-title">Page Not Found</h1>
          <p className="not-found-description">
            Oops! The page you're looking for doesn't exist or has been moved.
          </p>
          <p className="not-found-subdescription">
            Don't worry, let's get you back on track!
          </p>
        </div>

        <div className="not-found-actions">
          <button className="not-found-primary-button" onClick={handleGoHome}>
            🏠 Go to Dashboard
          </button>
          <button className="not-found-secondary-button" onClick={handleGoBack}>
            ← Go Back
          </button>
        </div>

        <div className="not-found-suggestions">
          <h3 className="not-found-suggestions-title">Popular Pages</h3>
          <div className="not-found-suggestions-links">
            <button
              className="not-found-suggestion-link"
              onClick={() => navigate("/dashboard")}
            >
              📊 Dashboard
            </button>
            <button
              className="not-found-suggestion-link"
              onClick={() => navigate("/sales/invoice/manage")}
            >
              📋 Invoices
            </button>
            <button
              className="not-found-suggestion-link"
              onClick={() => navigate("/purchases/bill/manage")}
            >
              🧾 Bills
            </button>
            <button
              className="not-found-suggestion-link"
              onClick={() => navigate("/reports")}
            >
              📈 Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
