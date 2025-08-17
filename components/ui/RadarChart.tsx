
import React from 'react';

interface RadarChartProps {
  data: { label: string; value: number }[]; // value should be 0-100
  themeColor: string;
  size?: number;
  isGameTheme?: boolean;
  isDarkMode?: boolean;
}

const MAX_VALUE = 100;
const LEVELS = 5; // Number of concentric polygons

export const RadarChart: React.FC<RadarChartProps> = ({
  data,
  themeColor,
  size = 280,
  isGameTheme = false,
  isDarkMode = false,
}) => {
  if (!data || data.length < 3) {
    // Need at least 3 points for a polygon
    return <div className={`w-full h-[${size}px] flex items-center justify-center text-xs ${isDarkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>Datos insuficientes para el gráfico (mín. 3 habilidades con valor).</div>;
  }
  
  const numAxes = data.length;
  const angleSlice = (Math.PI * 2) / numAxes;
  const radius = size * 0.35; // Main radius for data points
  const center = size / 2;

  const getCoordinates = (index: number, value: number): { x: number; y: number } => {
    const angle = angleSlice * index - Math.PI / 2; // Start from top
    const currentRadius = (value / MAX_VALUE) * radius;
    return {
      x: center + currentRadius * Math.cos(angle),
      y: center + currentRadius * Math.sin(angle),
    };
  };

  const dataPointsString = data
    .map((point, i) => {
      const { x, y } = getCoordinates(i, point.value);
      return `${x},${y}`;
    })
    .join(' ');

  const axisColor = isGameTheme ? (isDarkMode ? '#a3a3a3' : '#737373') : (isDarkMode ? '#404040' : '#d4d4d4');
  const labelColor = isGameTheme ? (isDarkMode ? '#e5e5e5' : '#262626') : (isDarkMode ? '#a3a3a3' : '#525252');
  const fontFamily = isGameTheme ? '"Press Start 2P", monospace' : 'Inter, sans-serif';
  const labelFontSize = isGameTheme ? '7px' : '9px';
  const polygonStrokeWidth = isGameTheme ? 2 : 1.5;
  const axisStrokeWidth = isGameTheme ? (isGameTheme ? 1.5 : 1) : 1;


  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
      <g>
        {/* Concentric Polygons (Grid) */}
        {[...Array(LEVELS)].map((_, levelIndex) => {
          const levelRadius = (radius / LEVELS) * (levelIndex + 1);
          const polygonPoints = Array.from({ length: numAxes })
            .map((__, i) => {
              const angle = angleSlice * i - Math.PI / 2;
              return `${center + levelRadius * Math.cos(angle)},${center + levelRadius * Math.sin(angle)}`;
            })
            .join(' ');
          return (
            <polygon
              key={`level-${levelIndex}`}
              points={polygonPoints}
              fill="none"
              stroke={axisColor}
              strokeWidth={axisStrokeWidth / 2}
              strokeDasharray={isGameTheme ? '2 2' : 'none'}
            />
          );
        })}

        {/* Axes and Labels */}
        {data.map((item, i) => {
          const angle = angleSlice * i - Math.PI / 2;
          const x1 = center;
          const y1 = center;
          const x2 = center + radius * Math.cos(angle);
          const y2 = center + radius * Math.sin(angle);

          const labelRadiusMultiplier = isGameTheme ? 1.25 : 1.18;
          const labelX = center + radius * labelRadiusMultiplier * Math.cos(angle);
          const labelY = center + radius * labelRadiusMultiplier * Math.sin(angle);
          
          let textAnchor = "middle";
          if (Math.abs(Math.cos(angle)) < 0.1) { // Top or bottom
             textAnchor = "middle";
          } else if (Math.cos(angle) > 0) { // Right side
             textAnchor = "start";
          } else { // Left side
             textAnchor = "end";
          }


          return (
            <g key={`axis-${i}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={axisColor} strokeWidth={axisStrokeWidth} />
              <text
                x={labelX}
                y={labelY}
                fontSize={labelFontSize}
                fill={labelColor}
                dominantBaseline="middle"
                textAnchor={textAnchor}
                fontFamily={fontFamily}
                style={{ letterSpacing: isGameTheme ? '0.5px' : 'normal' }}
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {/* Data Polygon */}
        <polygon
          points={dataPointsString}
          fill={`${themeColor}${isGameTheme ? '99' : '40'}`} // Semi-transparent fill
          stroke={themeColor}
          strokeWidth={polygonStrokeWidth}
        />
        {/* Data Points (optional, for emphasis) */}
        {!isGameTheme && data.map((point, i) => {
            const { x, y } = getCoordinates(i, point.value);
            return <circle key={`point-${i}`} cx={x} cy={y} r="2.5" fill={themeColor} />;
        })}
      </g>
    </svg>
  );
};