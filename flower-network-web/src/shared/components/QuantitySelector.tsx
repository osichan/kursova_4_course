"use client";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md" | "lg";
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 999,
  size = "md",
}: QuantitySelectorProps) {
  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  const sizeStyles = {
    sm: {
      button: "w-8 h-8 text-lg",
      display: "text-lg w-12",
    },
    md: {
      button: "w-12 h-12 text-xl",
      display: "text-2xl w-16",
    },
    lg: {
      button: "w-14 h-14 text-2xl",
      display: "text-3xl w-20",
    },
  };

  return (
    <div className="flex items-center space-x-4">
      <button
        onClick={handleDecrement}
        disabled={value <= min}
        className={`bg-pink-100 hover:bg-pink-200 text-pink-600 ${sizeStyles[size].button} rounded-lg font-bold transition disabled:opacity-50 disabled:cursor-not-allowed`}
        type="button"
      >
        -
      </button>
      <span
        className={`${sizeStyles[size].display} font-bold text-gray-800 text-center`}
      >
        {value}
      </span>
      <button
        onClick={handleIncrement}
        disabled={value >= max}
        className={`bg-pink-100 hover:bg-pink-200 text-pink-600 ${sizeStyles[size].button} rounded-lg font-bold transition disabled:opacity-50 disabled:cursor-not-allowed`}
        type="button"
      >
        +
      </button>
    </div>
  );
}
