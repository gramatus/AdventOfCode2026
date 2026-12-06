import { wrap } from "module";
import { getData, logJson, logJsonPretty, logString } from "../helpers.js";

// Add testdata (e.g. example data from the task) here when working out a solution.
const testData = `
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
`;
let sum = 0; // Add to this when summing up stuff
const data = getData("04-1", testData, true); // Change to true to switch to the complete data set
const lines = data.split("\n");
const colors = ["r", "o", "y", "g", "b", "v"] as const;
const colorsMutable = [...colors];
type Color = (typeof colors)[number];
type Pattern = (Color | null)[];
function getPatternRegExp(pattern: string): RegExp {
  let optionalPart = "";
  let i = 0;
  const charGroups: string[] = [];
  for (const char of pattern.split("").reverse()) {
    const charGroup = `[${char}?]`;
    charGroups.push(charGroup);
    if (i === 0) {
      optionalPart += `${charGroup}?`;
    } else {
      optionalPart = `(?:${charGroup}${optionalPart})?`;
    }
    i++;
  }
  const re = new RegExp(
    `^(?:${charGroups.reverse().join("")})+${optionalPart}$`,
    "i",
  );
  // logString(`${re.source}`);
  return re;
}
function addMorePatterns(
  lastPatterns: Set<string>,
  next: Color | null,
): Set<string> {
  const nextChars = next === null ? colorsMutable : [next];
  // logString(`options: ${nextChars.join()}`);
  const newPatterns = new Set<string>();
  if (lastPatterns.size === 0) {
    // logString("first character");
    for (const color of nextChars) {
      newPatterns.add(color);
      // allPatterns.add(getPatternRegExp(color));
    }
    return newPatterns;
  }
  // logString("not first");
  for (const color of nextChars) {
    for (const pattern of [...lastPatterns]) {
      const newPattern = pattern + color;
      newPatterns.add(newPattern);
      // allPatterns.add(getPatternRegExp(newPattern));
    }
  }
  return newPatterns;
}
function checkLine(line: Pattern, fullLine: string): number {
  // logJson(line);
  let lastPatterns = new Set<string>();
  for (const char of line) {
    lastPatterns = addMorePatterns(lastPatterns, char);
    for (const pattern of lastPatterns) {
      const re = getPatternRegExp(pattern);
      if (re.test(fullLine)) {
        // WE HAVE A WINNER!
        // logString(`WINNER: ${pattern}`);
        return pattern.length;
      }
    }
  }
  throw new Error("NO WINNER???");
  // for (let i = 0; i < line.length; i++) {
  //   const part = line.slice(0, i + 1);
  //   addNewPatterns(patterns, part);
  // }
}
function isColor(char: string): char is Color {
  if (!colors.includes(char as Color)) {
    throw new Error("Wrong input?");
  }
  return true;
}

for (const line of lines) {
  if (!line.trim()) continue; // empty line
  // Handle each line here, then add the result to sum
  // logString(`line: ${line}`);
  const pattern: Pattern = [];
  for (const char of line.split("")) {
    if (char === "?") {
      pattern.push(null);
    } else if (isColor(char)) {
      pattern.push(char);
    }
  }
  sum += checkLine(pattern, line);
  // break;
}
logString("Result: " + sum);
