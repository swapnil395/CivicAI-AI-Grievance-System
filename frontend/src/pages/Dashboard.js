
import React, { useCallback, useState } from "react";
import SubmitComplaint from "./SubmitComplaint";
import MyComplaints from "./MyComplaints";

function Dashboard({ user, onLogout }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleComplaintSubmitted = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  const name = user?.first_name || user?.username || "Citizen";

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h2>AI Grievance System</h2>
          <p>Citizen Portal</p>
        </div>

        <button className="logout-button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <section className="welcome-card">
          <h1>Welcome, {name}!</h1>
          <p>
            Report civic issues and track the progress of your
            submitted complaints.
          </p>
        </section>

        <SubmitComplaint
          onComplaintSubmitted={handleComplaintSubmitted}
        />

        <MyComplaints refreshKey={refreshKey} />
      </main>
    </div>
  );
}

export default Dashboard;
