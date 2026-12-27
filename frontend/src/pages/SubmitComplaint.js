
import React, { useState } from "react";
import api from "../services/api";

function SubmitComplaint({ onComplaintSubmitted }) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Water");
  const [urgency, setUrgency] = useState("Medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!description.trim()) {
      setError("Please enter a complaint description.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(null);

    try {
      const response = await api.post("complaints/", {
        text: description.trim(),
        category,
        urgency,
      });

      setSuccess(response.data);
      setDescription("");

      if (onComplaintSubmitted) {
        onComplaintSubmitted();
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to submit complaint. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="complaint-form-card">
      <h2>Submit New Complaint</h2>
      <p>Describe the civic issue you want to report.</p>

      {error && <div className="error">{error}</div>}

      {success && (
        <div className="success">
          <strong>Complaint submitted successfully!</strong>
          <p>Complaint ID: {success.complaint_id}</p>
          <p>Status: {success.status}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label>Complaint Description</label>

        <textarea
          rows="5"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your civic issue..."
          required
        />

        <label>Category</label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Water">Water</option>
          <option value="Roads">Roads</option>
          <option value="Electricity">Electricity</option>
          <option value="Other">Other</option>
        </select>

        <label>Urgency</label>

        <select
          value={urgency}
          onChange={(e) => setUrgency(e.target.value)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Complaint"}
        </button>
      </form>
    </section>
  );
}

export default SubmitComplaint;
