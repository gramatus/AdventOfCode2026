import { getData, logJson, logJsonPretty, logString } from "../helpers.js";

// Add testdata (e.g. example data from the task) here when working out a solution.
const testData = `
#####
#####
#####
#####
#####
`;
let sum = 0; // Add to this when summing up stuff
const data = getData("03-1", testData, true); // Change to true to switch to the complete data set
const lines = data.split("\n");
type Ground = "#" | ".";
const map: Ground[][] = [];
for (const line of lines) {
  if (!line.trim()) continue; // empty line
  // Handle each line here, then add the result to sum
  const mapLine: Ground[] = [];
  for (const point of line.split("")) {
    if (!point.trim()) continue;
    if (point !== "#" && point !== ".") throw new Error("Invalid data");
    mapLine.push(point);
  }
  map.push(mapLine);
}
type Point = { x: number; y: number };
function getGroundAtPoint(point: Point): Ground | undefined {
  return map[point.y]?.[point.x];
}
type Square = { a?: Point; b?: Point; c?: Point; d?: Point };
const squares: Square[] = [];
function findSquares(startPoint: Point, width: number) {
  if (getGroundAtPoint(startPoint) !== "#") {
    // not starting at a tree, no use looking
    return;
  }
  // traverse for square points
  const xTrees: Point[] = [];
  // +1 because we don't want _this_ tree, just the next one
  for (let x = startPoint.x + 1; x < width; x++) {
    // find next tree in x direction
    getGroundAtPoint({ x, y: startPoint.y });
    const xPoint: Point = { x, y: startPoint.y };
    if (getGroundAtPoint(xPoint) === "#") {
      // logString(`Tree found at ${JSON.stringify(xPoint)}`);
      xTrees.push(xPoint);
    }
  }
  // logJsonPretty(xTrees);
  for (const xPoint of xTrees) {
    // Check for matching trees
    const square: Square = {};
    square.a = startPoint;
    square.b = xPoint;
    const distance = xPoint.x - startPoint.x;
    // logString(`Next tree is ${distance} away`);
    // Tree at same distance one way?
    const yPoint: Point = { x: startPoint.x, y: startPoint.y + distance };
    if (getGroundAtPoint(yPoint) !== "#") {
      // not a square - same distance for y does not end in a tree
      continue;
    }
    square.c = yPoint;
    const xyPoint: Point = {
      x: startPoint.x + distance,
      y: startPoint.y + distance,
    };
    if (getGroundAtPoint(xyPoint) !== "#") {
      // not a square - same distance for y _and_ x does not end in a tree
      continue;
    }
    square.d = xyPoint;
    // logString(`this is a square: ${JSON.stringify(square)}`);
    squares.push(square);
  }
}
// find all squares from each point
for (let y = 0; y < map.length; y++) {
  const mapLine = map[y];
  if (mapLine === undefined) throw new Error("Off by one A?");
  const lineWidth = mapLine.length;
  for (let x = 0; x < mapLine.length; x++) {
    const point: Point = { x, y };
    if (map[point.y]?.[point.x] === undefined) throw new Error("Off by one B?");
    // do stuff with this point
    findSquares(point, lineWidth);
  }
}
sum = squares.length;
// logJsonPretty(map);
logString("Result: " + sum);
