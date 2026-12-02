import { getData, logString } from "../helpers.js";

// Add testdata (e.g. example data from the task) here when working out a solution.
const testData = `
vvvvvv
`;
let sum = 0; // Add to this when summing up stuff
const data = getData("02-1", testData, true); // Change to true to switch to the complete data set
const steps = data.split("");
function calculateDistance(current: string, next: string): number {
  if (current.length !== 1) {
    throw new Error("Wrong current value: '" + current + "'");
  }
  if (next.length !== 1) {
    throw new Error("Wrong next value: '" + next + "'");
  }
  const pattern = ["r", "o", "y", "g", "b", "v"];
  const curPos = pattern.indexOf(current);
  const nextPos = pattern.indexOf(next);
  let distance = 0;
  if (curPos < nextPos) {
    // Next position is later within the pattern
    distance = nextPos - curPos;
    // logString("later");
  } else if (curPos == nextPos) {
    // traveling the full distance to the next waypoint of the same color
    distance = 6;
    // logString("roundtrip");
  } else if (curPos > nextPos) {
    // Going round
    distance = nextPos + 6 - curPos;
    // logString("earlier");
  } else {
    throw new Error("cases above should be exhaustive...");
  }
  // logString(`${curPos} to ${nextPos} is a distance of: ${distance}`);
  return distance;
}
let robotCurrent = "r";
for (const step of steps) {
  if (!step.trim()) continue; // not a character or just whitespace
  sum += calculateDistance(robotCurrent, step);
  robotCurrent = step;
}
logString("Result: " + sum);
