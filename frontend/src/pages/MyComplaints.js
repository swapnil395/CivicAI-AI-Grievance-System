
import React, { useEffect, useState } from "react";
import api from "../services/api";

function MyComplaints({ refreshKey }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaints = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("complaints/");
        setComplaints(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load complaints."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [refreshKey]);

  if (loading) {
    return <p>Loading complaints...</p>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <section className="complaints-section">
      <h2>My Complaints</h2>
      <p className="section-description">
        Track your complaints and view AI-generated analysis.
      </p>

      {complaints.length === 0 ? (
        <div className="empty-complaints">
          <h3>No complaints yet</h3>
          <p>You have not submitted any complaints.</p>
        </div>
      ) : (
        <div className="complaint-list">
          {complaints.map((complaint) => (
            <article
              className="complaint-item"
              key={complaint.complaint_id}
            >
              {/* Complaint information */}
              <div className="complaint-header">
                <h3>{complaint.category} Complaint</h3>

                <span className={`status-badge ${String(
                  complaint.status
                ).toLowerCase().replace(/\s+/g, "-")}`}>
                  {complaint.status}
                </span>
              </div>

              <p className="complaint-description">
                {complaint.text}
              </p>

              <div className="complaint-details">
                <p>
                  <strong>Complaint ID:</strong>{" "}
                  {complaint.complaint_id}
                </p>

                <p>
                  <strong>Submitted urgency:</strong>{" "}
                  {complaint.urgency}
                </p>

                <p>
                  <strong>Submitted:</strong>{" "}
                  {complaint.created_at
                    ? new Date(
                        complaint.created_at
                      ).toLocaleString()
                    : "Not available"}
                </p>
              </div>

              {/* Gemini AI analysis */}
              <div className="ai-analysis-card">
                <div className="ai-analysis-header">
                  <h3>
                    <span aria-hidden="true">✦</span>{" "}
                    AI Complaint Analysis
                  </h3>

                  <span className={`ai-status ${
                    complaint.ai_analysis_status === "Completed"
                      ? "ai-completed"
                      : complaint.ai_analysis_status === "Failed"
                      ? "ai-failed"
                      : "ai-pending"
                  }`}>
                    {complaint.ai_analysis_status || "Pending"}
                  </span>
                </div>

                {complaint.ai_analysis_status === "Completed" ? (
                  <>
                    <div className="ai-result-grid">
                      <div className="ai-result">
                        <span>AI Category</span>
                        <strong>
                          {complaint.ai_category || "Not available"}
                        </strong>
                      </div>

                      <div className="ai-result">
                        <span>Recommended Urgency</span>
                        <strong>
                          {complaint.ai_urgency || "Not available"}
                        </strong>
                      </div>

                      <div className="ai-result">
                        <span>Recommended Department</span>
                        <strong>
                          {complaint.ai_department || "Not available"}
                        </strong>
                      </div>
                    </div>

                    <div className="ai-explanation">
                      <h4>AI Summary</h4>
                      <p>
                        {complaint.ai_summary ||
                          "Summary not available."}
                      </p>

                      <h4>Why this classification?</h4>
                      <p>
                        {complaint.ai_explanation ||
                          "Explanation not available."}
                      </p>
                    </div>

                    <p className="ai-disclaimer">
                      AI recommendations are preliminary and
                      may be reviewed by department staff.
                    </p>
                  </>
                ) : complaint.ai_analysis_status === "Failed" ? (
                  <p className="ai-message">
                    AI analysis could not be completed.
                    Your complaint has still been submitted.
                  </p>
                ) : (
                  <p className="ai-message">
                    AI analysis is pending. Please check again later.
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyComplaints;
