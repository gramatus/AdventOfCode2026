import { wrap } from "module";
import { getData, logJson, logJsonPretty, logString } from "../helpers.js";

// Add testdata (e.g. example data from the task) here when working out a solution.
const testData = `
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r
`;
let sum = 0; // Add to this when summing up stuff
const data = getData("04-1", testData, true); // Change to true to switch to the complete data set
const lines = data.replaceAll("\n", "").split("\n");

const colors = ["r", "o", "y", "g", "b", "v"] as const;
type Color = (typeof colors)[number];
type Pattern = (Color | null)[];

function getCharGroups(pattern: string): string[] {
  const charGroups: string[] = [];
  for (const char of pattern.split("").reverse()) {
    const charGroup = `[${char}?]`;
    charGroups.push(charGroup);
  }
  return charGroups;
}
function getOptionalPart(charGroups: string[]): string {
  let optionalPart = "";
  charGroups.forEach((charGroup, idx) => {
    if (idx === 0) {
      optionalPart += `${charGroup}?`;
    } else {
      optionalPart = `(${charGroup}${optionalPart})?`;
    }
  });
  return optionalPart;
}
function getPatternRegExp(pattern: string): RegExp {
  const charGroups = getCharGroups(pattern);
  const optionalPart = getOptionalPart(charGroups);
  const re = new RegExp(
    `^(${charGroups.reverse().join("")})+${optionalPart}?$`,
    "i",
  );
  return re;
}
/**
 * A RegExp that requires the pattern at least twice. If you don't match that, you are not a candidate for later (I think).
 */
function getPatternValidationRegExp(
  pattern: string,
  unknownLength: number,
  minRepeats: number,
): RegExp {
  const charGroups = getCharGroups(pattern);
  const op = getOptionalPart(charGroups);
  const cg = `(${charGroups.reverse().join("")})`;
  const up = `.{${unknownLength}}`;
  const re = new RegExp(
    `^(${cg}${up}?){${minRepeats},}(${op}){1}.{0,${unknownLength - 1}}$`,
    "i",
  );
  return re;
}

function checkLine(line: Pattern, fullLine: string): number {
  let lastPatterns: string[] = [];
  let charIndex = 0;
  for (const char of line) {
    charIndex++;
    // logString(`next: #${charIndex} = ${char}`);
    const repeatHint = 10; // Be bold and guess that the pattern repeats at least this many times. Lower if that gives no matches.
    const maxUnknownSize = Math.floor(line.length / repeatHint - charIndex);

    const newPatterns: string[] = [];
    const nextColors = char === null ? colors : [char];
    for (const color of nextColors) {
      for (let i = 0; i < lastPatterns.length || i < 1; i++) {
        const pattern = (lastPatterns[i] ?? "") + color;
        const re = getPatternRegExp(pattern);
        // logString(`${re.source}`);
        if (re.test(fullLine)) {
          // WE HAVE A WINNER!
          logString(`WINNER: ${pattern}`);
          return pattern.length;
        }
        let isPossiblePattern = false;
        for (let L = 0; L < maxUnknownSize + 1; L++) {
          const validationRe = getPatternValidationRegExp(
            pattern,
            L,
            repeatHint,
          );
          if (validationRe.test(fullLine)) {
            // logString(`kept: ${pattern}`);
            // logString(`${validationRe.source}`);
            isPossiblePattern = true;
          } else {
            // logString(`NOT kept: ${pattern}`);
          }
        }
        if (isPossiblePattern) {
          newPatterns.push(pattern);
        }
      }
    }
    logString(
      `patternList size: ${newPatterns.length} at charIndex ${charIndex} with maxUnknownSize ${maxUnknownSize}`,
    );
    lastPatterns = newPatterns;
    // logString(`patterns: ${JSON.stringify([...lastPatterns])}`);
  }
  throw new Error("NO WINNER???");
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
  logString(`line:\n${line}\n`);
  sum += checkLine(pattern, line);
}
logString("Result: " + sum);
