import { useState } from "react";
import ThreeDTwin from "../components/ThreeDTwin";
import { floorRooms, floorTelemetry } from "../data/sampleData";

function Twin3DPage() {
  const [selectedFloor, setSelectedFloor] = useState(2);
  const [viewMode, setViewMode] = useState("overview");
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  const metrics = floorTelemetry[selectedFloor];
  const rooms = floorRooms[selectedFloor] || [];
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) || null;
  const roomIssues = rooms.filter((room) => room.status !== "ok");

  const enterFloor = (floor) => {
    setSelectedFloor(floor);
    setViewMode("floor");
    setSelectedRoomId(null);
  };

  const goOverview = () => {
    setViewMode("overview");
    setSelectedRoomId(null);
  };

  return (
    <section className="page page-twin">
      <header className="page-header">
        <p className="eyebrow">Interactive Visualization</p>
        <h2>3D Digital Twin</h2>
        <p>
          Click a floor to enter inside view, inspect room-level layout, and trace active faults in
          real time.
        </p>
      </header>

      <div className="twin-layout">
        <article className="glass-card twin-panel">
          <div className="twin-toolbar">
            <button type="button" className={viewMode === "overview" ? "active" : ""} onClick={goOverview}>
              Building View
            </button>
            <button
              type="button"
              className={viewMode === "floor" ? "active" : ""}
              onClick={() => enterFloor(selectedFloor)}
            >
              Floor {selectedFloor} View
            </button>
          </div>

          <ThreeDTwin
            selectedFloor={selectedFloor}
            onSelectFloor={setSelectedFloor}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            selectedRoomId={selectedRoomId}
            onSelectRoomId={setSelectedRoomId}
          />

          <p className="hint-line">
            Tip: in building view click a floor to go inside. Double-click canvas to return.
          </p>
        </article>

        <article className="glass-card telemetry-panel">
          <h3>
            {viewMode === "overview" ? `Floor ${selectedFloor} Telemetry` : `Floor ${selectedFloor} Room Monitor`}
          </h3>
          <p>{metrics.status}</p>

          <div className="metric-grid">
            <div>
              <span>Energy</span>
              <strong>{metrics.energy} kWh</strong>
            </div>
            <div>
              <span>Temperature</span>
              <strong>{metrics.temperature} C</strong>
            </div>
            <div>
              <span>Risk</span>
              <strong>{metrics.risk}</strong>
            </div>
          </div>

          <div className="floor-switcher">
            {[1, 2, 3, 4, 5].map((floor) => (
              <button
                key={floor}
                type="button"
                onClick={() => enterFloor(floor)}
                className={selectedFloor === floor ? "active" : ""}
              >
                Floor {floor}
              </button>
            ))}
          </div>

          <div className="room-panel">
            <h4>Rooms</h4>
            <div className="room-list">
              {rooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  className={`room-item ${selectedRoomId === room.id ? "active" : ""} ${room.status}`}
                  onClick={() => {
                    setViewMode("floor");
                    setSelectedRoomId(room.id);
                  }}
                >
                  <span>{room.name}</span>
                  <strong>{room.status.toUpperCase()}</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="fault-panel">
            <h4>Detected Errors</h4>
            {selectedRoom && selectedRoom.error ? (
              <p className="fault active">{selectedRoom.name}: {selectedRoom.error}</p>
            ) : (
              <p className="fault">Select a warning/critical room to inspect its fault trace.</p>
            )}

            {roomIssues.length > 0 ? (
              <ul className="fault-list">
                {roomIssues.map((issueRoom) => (
                  <li key={issueRoom.id}>
                    <strong>{issueRoom.name}</strong>
                    <span>{issueRoom.error}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="fault">No active issues on this floor.</p>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

export default Twin3DPage;
