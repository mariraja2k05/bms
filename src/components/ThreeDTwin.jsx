import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { floorRooms, floorTelemetry } from "../data/sampleData";

const getFloorY = (floor) => (floor - 1) * 0.72 + 0.16;

function CameraRig({ viewMode, selectedFloor, selectedRoomId }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const lookMatrix = useRef(new THREE.Matrix4());
  const lookQuaternion = useRef(new THREE.Quaternion());

  useFrame(() => {
    if (viewMode === "overview") {
      targetPos.current.set(8.8, 6.7, 8.8);
      targetLook.current.set(0, 1.5, 0);
    } else {
      const floorY = getFloorY(selectedFloor);
      const selectedRoom = (floorRooms[selectedFloor] || []).find((room) => room.id === selectedRoomId);

      if (selectedRoom) {
        targetPos.current.set(selectedRoom.position[0], floorY + 0.62, selectedRoom.position[2] + 1.2);
        targetLook.current.set(selectedRoom.position[0], floorY + 0.25, selectedRoom.position[2]);
      } else {
        targetPos.current.set(0.2, floorY + 0.62, 2.35);
        targetLook.current.set(0, floorY + 0.25, -0.25);
      }
    }

    camera.position.lerp(targetPos.current, 0.06);
    lookMatrix.current.lookAt(camera.position, targetLook.current, camera.up);
    lookQuaternion.current.setFromRotationMatrix(lookMatrix.current);
    camera.quaternion.slerp(lookQuaternion.current, 0.09);
  });

  return null;
}

function ScanRings() {
  const ringA = useRef(null);
  const ringB = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ringA.current) {
      ringA.current.rotation.z = t * 0.4;
      ringA.current.material.opacity = 0.16 + ((Math.sin(t * 1.3) + 1) / 2) * 0.18;
    }
    if (ringB.current) {
      ringB.current.rotation.z = -t * 0.35;
      ringB.current.material.opacity = 0.12 + ((Math.cos(t * 1.1) + 1) / 2) * 0.14;
    }
  });

  return (
    <group position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}>
      <mesh ref={ringA}>
        <ringGeometry args={[2.4, 2.62, 80]} />
        <meshBasicMaterial color="#4fe2ff" transparent opacity={0.22} side={2} />
      </mesh>
      <mesh ref={ringB}>
        <ringGeometry args={[2.84, 3.02, 80]} />
        <meshBasicMaterial color="#3f6fff" transparent opacity={0.18} side={2} />
      </mesh>
    </group>
  );
}

function OverviewFloor({ floor, y, selectedFloor, onSelectFloor, onViewModeChange, viewMode }) {
  const risk = floorTelemetry[floor].risk;
  const isSelected = selectedFloor === floor;
  const isDimmed = viewMode === "floor" && !isSelected;

  const riskGlow = {
    Low: "#4fe2ff",
    Medium: "#78a8ff",
    High: "#4d67ff",
  };

  return (
    <group
      position={[0, y, 0]}
      onClick={() => {
        onSelectFloor(floor);
        onViewModeChange("floor");
      }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.22, 4.2]} />
        <meshStandardMaterial color="#10161d" roughness={0.72} metalness={0.2} transparent opacity={isDimmed ? 0.22 : 1} />
      </mesh>

      <mesh position={[0, 0.23, 0]} castShadow>
        <boxGeometry args={[3.55, 0.18, 3.55]} />
        <meshStandardMaterial
          color={isSelected ? "#1b2a40" : "#151d27"}
          roughness={0.6}
          metalness={0.32}
          emissive={riskGlow[risk]}
          emissiveIntensity={isSelected ? 0.2 : 0.08}
          transparent
          opacity={isDimmed ? 0.28 : 1}
        />
      </mesh>

      <mesh position={[0, 0.25, -1.28]}>
        <boxGeometry args={[2.8, 0.07, 0.04]} />
        <meshBasicMaterial color={riskGlow[risk]} transparent opacity={isDimmed ? 0.28 : 0.85} />
      </mesh>

      <mesh position={[0, 0.25, 1.28]}>
        <boxGeometry args={[2.8, 0.07, 0.04]} />
        <meshBasicMaterial color={riskGlow[risk]} transparent opacity={isDimmed ? 0.28 : 0.85} />
      </mesh>

      {(viewMode === "overview" || isSelected) && (
        <Html position={[0, 0.86, 0]} center>
          <div className="label-3d">Floor {floor}</div>
        </Html>
      )}
    </group>
  );
}

function FloorRoom({ room, selectedRoomId, onSelectRoomId }) {
  const isSelected = selectedRoomId === room.id;

  const roomColors = {
    ok: "#38d9ff",
    warn: "#7fa4ff",
    critical: "#5d67ff",
  };

  return (
    <group
      position={room.position}
      onClick={(event) => {
        event.stopPropagation();
        onSelectRoomId(room.id);
      }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={room.size} />
        <meshStandardMaterial
          color={isSelected ? "#99eeff" : roomColors[room.status]}
          roughness={0.45}
          metalness={0.3}
          emissive={roomColors[room.status]}
          emissiveIntensity={isSelected ? 0.7 : 0.35}
        />
      </mesh>

      <mesh position={[0, room.size[1] / 2 + 0.04, 0]}>
        <boxGeometry args={[room.size[0] - 0.12, 0.03, room.size[2] - 0.12]} />
        <meshBasicMaterial color="#091a2b" transparent opacity={0.45} />
      </mesh>

      <Html position={[0, room.size[1] / 2 + 0.22, 0]} center>
        <div className={`room-label room-${room.status}`}>{room.name}</div>
      </Html>
    </group>
  );
}

function FloorInterior({ selectedFloor, selectedRoomId, onSelectRoomId, baseY }) {
  const rooms = floorRooms[selectedFloor] || [];

  return (
    <group position={[0, baseY, 0]}>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.08, 4.8]} />
        <meshStandardMaterial color="#0e1520" roughness={0.85} metalness={0.1} />
      </mesh>

      <mesh position={[0, 0.4, -2.35]}>
        <boxGeometry args={[4.8, 0.8, 0.1]} />
        <meshStandardMaterial color="#1d2736" />
      </mesh>

      <mesh position={[-2.35, 0.4, 0]}>
        <boxGeometry args={[0.1, 0.8, 4.8]} />
        <meshStandardMaterial color="#1d2736" />
      </mesh>

      <mesh position={[2.35, 0.4, 0]}>
        <boxGeometry args={[0.1, 0.8, 4.8]} />
        <meshStandardMaterial color="#1d2736" />
      </mesh>

      <mesh position={[0, 0.08, 2.35]}>
        <boxGeometry args={[4.8, 0.12, 0.1]} />
        <meshStandardMaterial color="#2d415c" emissive="#2d415c" emissiveIntensity={0.25} />
      </mesh>

      {rooms.map((room) => (
        <FloorRoom key={room.id} room={room} selectedRoomId={selectedRoomId} onSelectRoomId={onSelectRoomId} />
      ))}
    </group>
  );
}

function Skyline() {
  const blocks = useMemo(
    () => [
      { p: [-6.5, 2.5, -4.8], s: [1.7, 5, 1.7] },
      { p: [-7.8, 1.8, -6.1], s: [1.2, 3.6, 1.2] },
      { p: [6.7, 2.8, -5.5], s: [1.8, 5.6, 1.8] },
      { p: [8.1, 1.9, -6.6], s: [1.3, 3.8, 1.3] },
    ],
    []
  );

  return (
    <group>
      {blocks.map((block, idx) => (
        <mesh key={idx} position={block.p} castShadow>
          <boxGeometry args={block.s} />
          <meshStandardMaterial color="#11161c" metalness={0.36} roughness={0.58} />
        </mesh>
      ))}
    </group>
  );
}

function ThreeDTwin({
  selectedFloor,
  onSelectFloor,
  viewMode,
  onViewModeChange,
  selectedRoomId,
  onSelectRoomId,
}) {
  const floors = [1, 2, 3, 4, 5];

  return (
    <div className="canvas-wrap" onDoubleClick={() => onViewModeChange("overview")}>
      <Canvas shadows camera={{ position: [8.8, 6.7, 8.8], fov: 42 }}>
        <fog attach="fog" args={["#04070d", 6, 26]} />
        <ambientLight intensity={0.32} />
        <directionalLight
          castShadow
          position={[4.5, 9, 6]}
          intensity={1.2}
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-4.4, 3.5, -3.8]} intensity={0.55} color="#56dfff" />
        <pointLight position={[4.8, 2.8, -4.4]} intensity={0.42} color="#446dff" />

        <CameraRig viewMode={viewMode} selectedFloor={selectedFloor} selectedRoomId={selectedRoomId} />

        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#070a0f" roughness={0.95} metalness={0.05} />
        </mesh>

        <mesh position={[0, -0.04, 0]} receiveShadow>
          <cylinderGeometry args={[3.6, 3.6, 0.22, 80]} />
          <meshStandardMaterial color="#0f151d" roughness={0.84} metalness={0.18} />
        </mesh>

        <Skyline />

        {floors.map((floor, index) => (
          <OverviewFloor
            key={floor}
            floor={floor}
            y={getFloorY(index + 1)}
            selectedFloor={selectedFloor}
            onSelectFloor={onSelectFloor}
            onViewModeChange={onViewModeChange}
            viewMode={viewMode}
          />
        ))}

        {viewMode === "floor" && (
          <FloorInterior
            selectedFloor={selectedFloor}
            selectedRoomId={selectedRoomId}
            onSelectRoomId={onSelectRoomId}
            baseY={getFloorY(selectedFloor)}
          />
        )}

        <ScanRings />

        <Environment preset="city" />
        <OrbitControls
          enabled={viewMode === "overview"}
          enablePan={false}
          minDistance={5.7}
          maxDistance={14.5}
          minPolarAngle={0.45}
          maxPolarAngle={Math.PI / 2.15}
        />
      </Canvas>
    </div>
  );
}

export default ThreeDTwin;
