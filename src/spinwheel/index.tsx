import { useState, useRef, useEffect } from "react";
import { ColorArray, SpinWheelProps } from "./types";
import "./style.css";

// Generates colors cyclically
function createColorGenerator(colorArray?: ColorArray) {
  const colors: ColorArray = colorArray?.length
    ? colorArray
    : ["#ff0f7b", "#ff930f", "#45caff", "red", "blue"];
  let currentIndex = 0;

  return function () {
    const color = colors[currentIndex];
    currentIndex = (currentIndex + 1) % colors.length;
    return color;
  };
}

// Default items for demo
const demoOptionData = [
  { name: "happy" },
  { name: "fortunate" },
  { name: "blessed" },
  { name: "gifted" },
  { name: "promising" },
  { name: "favored" },
  { name: "good" },
];

export const SpinWheel = ({
  itemColors = [],
  borderColor = "#666",
  items = demoOptionData,
  spinActionName = "spin",
  size = 400,
  spinTime = 3000,
  spinCount = 4,
  onResult,
  onFinishSpin,
  onSpinComplete,
  spinContainerStyle,
  spinWheelStyle,
  spinButtonStyle,
  spinFontStyle,
  spinItemStyle,
}: SpinWheelProps & { spinCount?: number; onSpinComplete?: () => void }) => {
  const getColor = createColorGenerator(itemColors);
  const [spinsRemaining, setSpinsRemaining] = useState(spinCount);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const animationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const wheelRef = useRef<HTMLDivElement>(null);

  const sidePercent =
    ((size - Math.tan((45 - 360 / items.length / 2) * (Math.PI / 180)) * size) /
      size) *
    100;

  // Handle Spin Button Click
  const handleSpin = () => {
    if (isSpinning || spinsRemaining <= 0) return;

    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }

    const randItemIndex = Math.floor(Math.random() * items.length);

    // Reset to initial position before starting spin
    if (wheelRef.current) {
      wheelRef.current.style.transition = "none";
      setRotation(0);
    }

    // Delay to ensure reset is applied visually before spinning
    setTimeout(() => {
      setIsSpinning(true);

      if (wheelRef.current) {
        wheelRef.current.style.transition = `transform ${Math.floor(
          spinTime / 1000
        )}s ease`;
      }

      const targetRotation = 720 + randItemIndex * (360 / items.length);
      setRotation(targetRotation);

      // Immediately call onResult with selected item
      onResult?.(items[randItemIndex]);

      animationTimeoutRef.current = setTimeout(() => {
        setIsSpinning(false);

        const newSpinsRemaining = spinsRemaining - 1;
        setSpinsRemaining(newSpinsRemaining);

        onFinishSpin?.(items[randItemIndex]);

        if (newSpinsRemaining === 0) {
          onSpinComplete?.();
        }
      }, spinTime);
    }, 50);
    // console.log(rotationRef.current);
    // console.log(currentRotation);
    console.log(randItemIndex);
    console.log(items[randItemIndex]);
  };

  // Handle Reset Button Click
  const handleReset = () => {
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
    setSpinsRemaining(spinCount);
    setRotation(0);
    setIsSpinning(false);
  };

  return (
    <div
      className="spin-container"
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 15px #333 inset, 0 0 15px ${borderColor}`,
        ...spinContainerStyle,
      }}
    >
      {/* Spin Button */}
      <button
        title="Spin"
        className="spin-button"
        style={{ ...spinButtonStyle }}
        onClick={handleSpin}
        disabled={isSpinning || spinsRemaining <= 0}
      >
        {spinsRemaining > 0
          ? `${spinActionName} (${spinsRemaining} left)`
          : "No spins left"}
      </button>

      {/* Optional Reset Button */}
      {spinsRemaining === 0 && (
        <button
          title="Reset Spins"
          className="reset-button"
          style={{ marginTop: "10px", ...spinButtonStyle }}
          onClick={handleReset}
        >
          Reset Spins
        </button>
      )}

      {/* The Wheel */}
      <div
        ref={wheelRef}
        className="spin-wheel"
        style={{
          border: `solid 5px ${borderColor}`,
          transform: `rotate(-${rotation}deg)`,
          ...spinWheelStyle,
        }}
      >
        {items.map((item, index) => (
          <div
            key={typeof item === "string" ? item : item.name}
            className="option"
            style={{
              backgroundColor: getColor(),
              transform: `rotate(${(360 / items.length) * index + 45}deg)`,
              clipPath: `polygon(0 0, ${sidePercent}% 0, 100% 100%, 0 ${sidePercent}%)`,
              ...spinItemStyle,
            }}
          >
            <span style={{ ...spinFontStyle }}>
              {typeof item === "string" ? item : item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
