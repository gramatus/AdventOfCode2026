import { getData, logJson, logJsonPretty, logString } from "../helpers.js";

// Add testdata (e.g. example data from the task) here when working out a solution.
const testData = `
....#..
.......
#......
.......
......#
.......
..#....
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
const mapHeight = map.length;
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
    const xPoint: Point = { x, y: startPoint.y };
    if (getGroundAtPoint(xPoint) === "#") {
      xTrees.push(xPoint);
    }
    // Check for trees that might be part of a rotated square. Again +1 because we want to start one line down.
    for (let y = xPoint.y + 1; y < mapHeight; y++) {
      const rotatedXPoint: Point = { x, y };
      if (getGroundAtPoint(rotatedXPoint) === "#") {
        xTrees.push(rotatedXPoint);
      }
    }
  }
  // logJson(xTrees);
  for (const xPoint of xTrees) {
    // Check for matching trees
    const square: Square = {};
    square.a = startPoint;
    square.b = xPoint;
    const distance1 = xPoint.x - startPoint.x;
    const distance2 = xPoint.y - startPoint.y;
    // This is point (c), the point "down" from startpoint (a), calculated before the "far corner" (d)
    const yPoint: Point = {
      x: startPoint.x - distance2,
      y: startPoint.y + distance1,
    };
    if (getGroundAtPoint(yPoint) !== "#") {
      // not a square - same distance for y does not end in a tree
      continue;
    }
    square.c = yPoint;
    const xyPoint: Point = {
      x: xPoint.x - distance2,
      y: xPoint.y + distance1,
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
