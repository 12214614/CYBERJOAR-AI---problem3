import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState } from "react";
import growthData from "../data/growthData";

// Score calculation
const calculateScore = (area) => {
  return (
    area.priceGrowth * 0.4 +
    area.rentalDemand * 0.3 +
    area.infraScore * 0.3
  ) * 10;
};

// Color logic
const getColor = (score) => {
  if (score > 75) return "#e4572e";
  if (score > 50) return "#f4a261";
  return "#2a9d8f";
};

const GrowthMap = () => {
  const [filter, setFilter] = useState("ALL");

  // Filter logic
  const filteredData = growthData.filter((area) => {
    const score = calculateScore(area);

    if (filter === "HIGH") return score > 75;
    if (filter === "MEDIUM") return score > 50 && score <= 75;
    if (filter === "LOW") return score <= 50;

    return true;
  });

  // Top 3 areas
  const topAreas = [...growthData]
    .map((area) => ({
      ...area,
      score: calculateScore(area),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const filterOptions = [
    { key: "ALL", label: "All " },
    { key: "HIGH", label: "High" },
    { key: "MEDIUM", label: "Medium" },
    { key: "LOW", label: "Low" },
  ];

  return (
    <div className="growth-map-shell">
      <div className="growth-map-note">
        <p className="growth-map-kicker">Quick read</p>
        <h2>Where the growth feels strongest right now</h2>
        <p>
          Bigger circles mean a stronger mix of price growth, rental demand,
          and infra. Nothing too fancy, just a simple read.
        </p>
      </div>

      <div className="growth-map-legend">
        <div className="legend-row">
          <span className="legend-dot high" />
          <span>High areas</span>
        </div>
        <div className="legend-row">
          <span className="legend-dot medium" />
          <span>Medium areas</span>
        </div>
        <div className="legend-row">
          <span className="legend-dot low" />
          <span>Low areas</span>
        </div>
      </div>

      <div className="growth-map-filter">
        {filterOptions.map((option) => (
          <button
            key={option.key}
            className={filter === option.key ? "active" : ""}
            onClick={() => setFilter(option.key)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="growth-map-toplist">
        <h4>Top picks</h4>
        {topAreas.map((area, index) => (
          <div key={`${area.name}-${index}`} className="toplist-item">
            <span>{area.name}</span>
            <strong>{area.score.toFixed(1)}</strong>
          </div>
        ))}
      </div>

      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        className="growth-map"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {filteredData.map((area, index) => {
          const score = calculateScore(area);
          const radius = Math.max(8, score / 5);

          return (
            <CircleMarker
              key={index}
              center={[area.lat, area.lng]}
              radius={radius}
              pathOptions={{
                color: getColor(score),
                fillOpacity: 0.6,
              }}
            >
              <Popup>
                <h3>{area.name}</h3>
                <p><strong>Growth score:</strong> {score.toFixed(1)}</p>
                <p>Price Growth: {area.priceGrowth}</p>
                <p>Rental Demand: {area.rentalDemand}</p>
                <p>Infra Score: {area.infraScore}</p>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default GrowthMap;