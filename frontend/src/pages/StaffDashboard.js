
import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./StaffDashboard.css";

function StaffDashboard({ user, onLogout }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("Dashboard");

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("staff/complaints/");
      const data = response.data;

      setComplaints(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load assigned complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const updateComplaint = async (complaintId, status, remarks) => {
    try {
      await api.patch(`staff/complaints/${complaintId}/`, {
        status,
        staff_remarks: remarks,
      });

      await fetchComplaints();
      alert("Complaint updated successfully!");
    } catch (err) {
      alert(
        err.response?.data?.detail ||
        "Unable to update complaint."
      );
    }
  };

  const stats = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter(c => c.status === "Pending").length,
    progress: complaints.filter(c => c.status === "In Progress").length,
    resolved: complaints.filter(c => c.status === "Resolved").length,
    high: complaints.filter(c => c.urgency === "High").length,
  }), [complaints]);

  const filteredComplaints = complaints.filter(complaint => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (complaint.text || "").toLowerCase().includes(searchText) ||
      (complaint.category || "").toLowerCase().includes(searchText) ||
      (complaint.complaint_id || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || complaint.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="staff-layout">

      <aside className="staff-sidebar">
        <div className="staff-brand">
          <div className="brand-icon">G</div>
          <div>
            <h2>GrievanceAI</h2>
            <span>Staff Portal</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <button
          className={`nav-item ${activeTab === "Dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("Dashboard")}
        >
          <span>▦</span> Dashboard
        </button>

        <button
          className={`nav-item ${activeTab === "Complaints" ? "active" : ""}`}
          onClick={() => setActiveTab("Complaints")}
        >
          <span>▤</span> My Complaints
          <span className="nav-count">{stats.total}</span>
        </button>

        <div className="sidebar-label">ACCOUNT</div>

        <button className="nav-item" onClick={fetchComplaints}>
          <span>↻</span> Refresh Data
        </button>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {(user?.username || "S").charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <strong>{user?.username || "Staff"}</strong>
            <span>Department Staff</span>
          </div>
          <button className="logout-icon" onClick={onLogout} title="Logout">
            ↪
          </button>
        </div>
      </aside>

      <main className="staff-main">

        <header className="staff-topbar">
          <div>
            <span className="breadcrumb">Staff Portal / {activeTab}</span>
            <h1>{activeTab === "Dashboard" ? "Dashboard Overview" : "My Complaints"}</h1>
          </div>

          <div className="topbar-right">
            <div className="department-chip">
              <span className="online-dot"></span>
              {user?.department || "Department"}
            </div>
            <button className="logout-button" onClick={onLogout}>
              Logout ↗
            </button>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h2>Welcome back, {user?.username || "Staff"}!</h2>
            <p>Here is an overview of your assigned complaints and department activity.</p>
          </div>

          <button className="refresh-button" onClick={fetchComplaints}>
            ↻ Refresh
          </button>
        </section>

        <section className="stats-grid">
          <StatCard title="Total Assigned" value={stats.total} icon="▤" color="blue" />
          <StatCard title="Pending" value={stats.pending} icon="◷" color="orange" />
          <StatCard title="In Progress" value={stats.progress} icon="↗" color="purple" />
          <StatCard title="Resolved" value={stats.resolved} icon="✓" color="green" />
        </section>

        <section className="priority-banner">
          <div className="priority-icon">!</div>
          <div>
            <strong>High Priority Attention</strong>
            <p>You currently have {stats.high} high-priority complaint(s) assigned.</p>
          </div>
          <span className="priority-count">{stats.high}</span>
        </section>

        <section className="complaints-section">
          <div className="section-heading">
            <div>
              <h2>Assigned Complaints</h2>
              <p>Review and manage complaints assigned to your department.</p>
            </div>
            <span className="result-count">{filteredComplaints.length} Records</span>
          </div>

          <div className="filter-toolbar">
            <input
              type="text"
              placeholder="Search by description, category or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {loading && <div className="empty-state">Loading complaints...</div>}

          {error && <div className="error-message">{error}</div>}

          {!loading && !error && filteredComplaints.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>No complaints found</h3>
              <p>There are no complaints matching your search or filter.</p>
            </div>
          )}

          <div className="complaint-list">
            {!loading && !error && filteredComplaints.map(complaint => (
              <ComplaintCard
                key={complaint.complaint_id}
                complaint={complaint}
                onUpdate={updateComplaint}
              />
            ))}
          </div>
        </section>

        <footer className="staff-footer">
          AI Grievance Management System · Staff Portal
        </footer>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

function ComplaintCard({ complaint, onUpdate }) {
  const [status, setStatus] = useState(complaint.status);
  const [remarks, setRemarks] = useState(complaint.staff_remarks || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStatus(complaint.status);
    setRemarks(complaint.staff_remarks || "");
  }, [complaint]);

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(complaint.complaint_id, status, remarks);
    setSaving(false);
  };

  return (
    <article className="complaint-card">
      <div className="complaint-card-header">
        <div>
          <span className="complaint-label">COMPLAINT ID</span>
          <h3>{complaint.complaint_id}</h3>
        </div>

        <div className="card-badges">
          <span className={`urgency-badge ${(complaint.urgency || "Low").toLowerCase()}`}>
            {complaint.urgency || "Low"} Priority
          </span>
          <span className={`status-badge ${complaint.status.toLowerCase().replace(" ", "-")}`}>
            {complaint.status}
          </span>
        </div>
      </div>

      <div className="complaint-description">
        <span className="complaint-label">DESCRIPTION</span>
        <p>{complaint.text || "No description available."}</p>
      </div>

      <div className="complaint-meta">
        <div>
          <span>Category</span>
          <strong>{complaint.category}</strong>
        </div>
        <div>
          <span>Urgency</span>
          <strong>{complaint.urgency}</strong>
        </div>
        <div>
          <span>AI Analysis</span>
          <strong>{complaint.ai_analysis_status || "Pending"}</strong>
        </div>
      </div>

      <div className="ai-information">
        <div className="ai-heading">
          <span>✦</span>
          AI Analysis Insights
        </div>
        <p><strong>Summary:</strong> {complaint.ai_summary || "Not available"}</p>
        <p><strong>Recommended Department:</strong> {complaint.ai_department || "Not available"}</p>
        <p><strong>Explanation:</strong> {complaint.ai_explanation || "Not available"}</p>
      </div>

      {complaint.image && (
        <div className="complaint-image">
          <span className="complaint-label">ATTACHED IMAGE</span>
          <a href={complaint.image} target="_blank" rel="noreferrer">
            View uploaded image
          </a>
        </div>
      )}

      <div className="update-panel">
        <h4>Update Complaint</h4>

        <div className="update-fields">
          <div>
            <label>Complaint Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="remarks-field">
            <label>Staff Remarks</label>
            <textarea
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              placeholder="Write progress updates or resolution details..."
              rows="3"
            />
          </div>
        </div>

        <div className="save-row">
          <button
            className="save-button"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default StaffDashboard;