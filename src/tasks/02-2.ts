import { getData, logJsonPretty, logString } from "../helpers.js";

// Add testdata (e.g. example data from the task) here when working out a solution.
const testData = `
roygbvroygbvroygbv
`;
let sum = 0; // Add to this when summing up stuff
const data = getData("02-1", testData, true); // Change to true to switch to the complete data set
const steps = data.split("");
const pattern = ["r", "o", "y", "g", "b", "v"] as const;
type color = (typeof pattern)[number];

const groups: { [col in color]?: number } = {};
for (const step of steps) {
  if (!step.trim()) continue; // not a character or just whitespace
  const stepTyped = step as color;
  if (groups[stepTyped] === undefined) {
    groups[stepTyped] = 0;
  }
  groups[stepTyped]++;
}
logJsonPretty(groups);

function calculateDistance(a: color, b: color): number {
  const curPos = pattern.indexOf(a);
  const nextPos = pattern.indexOf(b);
  let distance = 0;
  if (curPos < nextPos) {
    distance = nextPos - curPos;
  } else if (curPos == nextPos) {
    distance = 6;
  } else if (curPos > nextPos) {
    distance = nextPos + 6 - curPos;
  } else {
    throw new Error("cases above should be exhaustive...");
  }
  return distance;
}

function getNext(current: color): color | undefined {
  //  what is the color furthers away that we can jump to?
  let next: color | undefined = undefined;
  let nextDistance = 0;
  for (const col of pattern) {
    // This color has no waypoints
    if (groups[col] === undefined) continue;
    // Cannot jump to this color, no more waypoints
    if (groups[col] === 0) continue;
    const distanceFromCurrent = calculateDistance(current, col);
    if (distanceFromCurrent > nextDistance) {
      nextDistance = distanceFromCurrent;
      next = col;
    }
  }
  if (next === undefined) {
    // reached the end
    return next;
  } else if (groups[next] === undefined) {
    logJsonPretty(groups);
    throw new Error("Should not happen 2");
  } else {
    groups[next]!--;
    sum += nextDistance;
    return next;
  }
}

let robotCurrent: color | undefined = "r";
const maxIterations = data.length * 2;
// logString(`maxIterations: ${maxIterations}`);
let i = 0;
while (robotCurrent !== undefined && i < maxIterations) {
  robotCurrent = getNext(robotCurrent);
  i++;
  // logString(i);
}
logString("Result: " + sum);
