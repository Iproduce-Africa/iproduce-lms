"use client";

import { useMemo } from "react";
import {
  VictoryAxis,
  VictoryBar,
  VictoryChart,
  VictoryTooltip,
} from "victory";
import {
  formatLearningActivityTooltip,
  getLearningActivityChartData,
  learningActivityChartColors,
} from "@/lib/learner/learning-activity-chart";
import type { DashboardActivity } from "@/lib/learner/server/dashboard-server";

const barTooltipEvents = [
  {
    target: "data" as const,
    eventHandlers: {
      onMouseOver: () => [
        {
          target: "labels" as const,
          mutation: () => ({ active: true }),
        },
      ],
      onMouseOut: () => [
        {
          target: "labels" as const,
          mutation: () => ({ active: false }),
        },
      ],
    },
  },
];

export function LearningActivityChart({
  activity,
}: {
  activity: DashboardActivity;
}) {
  const data = useMemo(() => getLearningActivityChartData(activity), [activity]);
  const tickValues = useMemo(() => data.map((item) => item.x), [data]);
  const tickFormat = useMemo(() => {
    const labels = Object.fromEntries(data.map((item) => [item.x, item.label]));
    return (value: string) => labels[value] ?? value;
  }, [data]);

  return (
    <div className="h-36 w-full">
      <VictoryChart
        domainPadding={{ x: [24, 24], y: 12 }}
        height={144}
        padding={{ top: 8, bottom: 28, left: 36, right: 16 }}
        animate={{ duration: 500, onLoad: { duration: 500 } }}
      >
        <VictoryAxis
          dependentAxis
          tickFormat={(value: number) =>
            Number.isInteger(value) ? String(value) : ""
          }
          style={{
            axis: { stroke: "transparent" },
            grid: {
              stroke: learningActivityChartColors.grid,
              strokeDasharray: "4,4",
            },
            tickLabels: {
              fill: learningActivityChartColors.axis,
              fontSize: 10,
              fontFamily: "var(--font-inter), system-ui, sans-serif",
            },
          }}
        />
        <VictoryAxis
          tickFormat={tickFormat}
          tickValues={tickValues}
          style={{
            axis: { stroke: "transparent" },
            tickLabels: {
              fill: learningActivityChartColors.axis,
              fontSize: 10,
              fontFamily: "var(--font-inter), system-ui, sans-serif",
            },
          }}
        />
        <VictoryBar
          barRatio={0.65}
          cornerRadius={{ top: 6 }}
          data={data}
          events={barTooltipEvents}
          labelComponent={
            <VictoryTooltip
              constrainToVisibleArea
              cornerRadius={8}
              dy={-4}
              flyoutPadding={{ top: 6, bottom: 6, left: 10, right: 10 }}
              flyoutStyle={{
                fill: "#154212",
                stroke: "transparent",
              }}
              pointerLength={6}
              renderInPortal={false}
              style={{
                fill: "#ffffff",
                fontSize: 11,
                fontFamily: "var(--font-inter), system-ui, sans-serif",
              }}
              text={({ datum }) => formatLearningActivityTooltip(datum)}
            />
          }
          labels={({ datum }) => formatLearningActivityTooltip(datum)}
          x="x"
          y="sessions"
          style={{
            data: {
              fill: ({ datum }) =>
                datum.highlighted
                  ? learningActivityChartColors.barHighlighted
                  : learningActivityChartColors.bar,
            },
          }}
        />
      </VictoryChart>
    </div>
  );
}
