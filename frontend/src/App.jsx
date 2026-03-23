import React, { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

export default function App() {
  const [level, setLevel] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePredict = async (event) => {
    event.preventDefault();
    setError("");
    setPrediction(null);

    if (!level.trim()) {
      setError("Please enter a level value.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ level: Number(level) }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Prediction failed.");
      }

      setPrediction(data.prediction);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <h1>ML Prediction</h1>
      <form onSubmit={handlePredict} className="card">
        <label htmlFor="level">Level</label>
        <input
          id="level"
          type="number"
          step="any"
          value={level}
          onChange={(event) => setLevel(event.target.value)}
          placeholder="Enter level"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Predicting..." : "Predict"}
        </button>
      </form>

      {error && <p className="error">Error: {error}</p>}
      {prediction !== null && !error && (
        <p className="result">Predicted value: {prediction}</p>
      )}
    </main>
  );
}
