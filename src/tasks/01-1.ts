import { getData, logJsonPretty, logString } from "../helpers.js";

// Add testdata (e.g. example data from the task) here when working out a solution.
const testData = `
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`;
let sum = 0; // Add to this when summing up stuff
const data = getData("01-1", testData, true); // Change to true to switch to the complete data set
const lines = data.split("\n");
const values: { [num: number]: number } = {};
for (const line of lines) {
  if (!line.trim()) continue; // empty line
  // Handle each line here, then add the result to sum
  const num = parseInt(line);
  if (isNaN(num)) {
    throw new Error("Parsint failed, should not happen");
  }
  if (values[num] === undefined) {
    values[num] = 0;
  }
  values[num]++;
}
const sorted = Object.entries(values)
  .map(([num, count]) => ({
    num: parseInt(num),
    count,
  }))
  .sort((a, b) => b.count - a.count);
logJsonPretty(sorted.slice(0, 3));
sum = sorted[0]!.num * sorted[1]!.num * sorted[2]!.num;
logString("Result: " + sum);

