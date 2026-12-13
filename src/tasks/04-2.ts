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
let productLength = -1;

function stringToArray(str: string, fullLength: number): number[] {
  const arr = new Array<number>(fullLength);
  str.split("").forEach((c, idx) => {
    for (let i = 0; i < colors.length; i++) {
      if (c === colors[i]) {
        arr[idx] = i + 1;
        return;
      }
    }
    if (c === "?") {
      arr[idx] = 0;
      return;
    }
    throw new Error(
      "Should never get here - char does not match expected values"
    );
  });
  return arr;
}
type ComplexValue = { real: number; imaginary: number };
function getComplexX(k: number, n: number): ComplexValue {
  const angle = (2 * Math.PI * k) / n; // radians: k/N of a full turn
  const real = Math.cos(angle); // horizontal part
  const imaginary = Math.sin(angle); // the i part
  return { real, imaginary };
}
function nearestPowerOf2(n: number) {
  return 1 << (31 - Math.clz32(n));
}
function multiplyComplexValues(
  first: ComplexValue,
  second: ComplexValue
): ComplexValue {
  return {
    real: first.real * second.real - first.imaginary * second.imaginary,
    imaginary: first.real * second.imaginary + first.imaginary * second.real,
  };
}
function addComplexValues(
  first: ComplexValue,
  second: ComplexValue
): ComplexValue {
  return {
    real: first.real + second.real,
    imaginary: first.imaginary + second.imaginary,
  };
}
function getNegativeComplexValue(x: ComplexValue): ComplexValue {
  return { real: x.real * -1, imaginary: x.imaginary * -1 };
}

/**
 * Remember this only looks at one of those polynomials...
 * @param coefficients the coefficients to turn into value form
 * @returns the value form that matches the coefficient form of the array
 */
function fft(coefficients: number[]): ComplexValue[] {
  const n = coefficients.length;
  if (n === 1) {
    return [{ real: coefficients[0]!, imaginary: 0 }];
  }
  const split = SplitCoefficients(coefficients);
  const evenValues = fft(split.evenPolynomials);
  const oddValues = fft(split.oddPolynomials);
  const result = new Array<ComplexValue>(n);
  // since (-x)² equals x², we only need to calculate the negative value once (the squared bit is already calculated)
  for (let k = 0; k < n / 2; k++) {
    // For points on the unit circle, squaring doubles the angle.
    // Or to put it another way: when you double the angle, the x value is the square of the x value at half the angle
    // Since we inside the fft are calculating only half of a polynomial (either the odd or even half),
    // the number of points are n/2 for the full polynomial. That means the X-values we get here are for the double angles, thus this is kinda the x-squared we want.
    // Or at least one level down (which is where we get "evenValues" and "oddValues") that is so.
    const x = getComplexX(k, n);

    const EofXsquared = evenValues[k]!;
    const OofXsquared = oddValues[k]!;
    // p(x) = E(x²) + xO(x²)
    result[k] = addComplexValues(
      EofXsquared,
      multiplyComplexValues(x, OofXsquared)
    );
    // p(-x) = E((-x)²) + (-x)(O((-x)²))
    result[k + n / 2] = addComplexValues(
      EofXsquared,
      multiplyComplexValues(getNegativeComplexValue(x), OofXsquared)
    );
  }
  return result;
}

type SplitCoefficients = {
  evenPolynomials: number[];
  oddPolynomials: number[];
};
function SplitCoefficients(parentPolynomial: number[]): SplitCoefficients {
  const evenPolynomials: number[] = [];
  const oddPolynomials: number[] = [];
  for (let i = 0; i < parentPolynomial.length; i = i + 2) {
    evenPolynomials.push(parentPolynomial[i]!);
    oddPolynomials.push(parentPolynomial[i + 1]!);
  }
  return { evenPolynomials, oddPolynomials };
}

function initialConvolutedCode(str1: string, str2: string) {
  // Compute nearest lower power of 2 for n in [1, 2**31-1]:
  const productLength = nearestPowerOf2(str1.length + str2.length - 1);

  const arr1 = stringToArray(str1, productLength);
  const arr2 = stringToArray(str2, productLength);

  // const distanceToOpposite = productLength / 2;

  const productValues: ComplexValue[] = [];
  const valueForm1 = fft(arr1);
  const valueForm2 = fft(arr2);

  for (let k = 0; k < productLength; k++) {
    productValues.push(multiplyComplexValues(valueForm1[k]!, valueForm2[k]!));
  }
  // TODO: we now have that valueForm of the polynomial product and can start doing some interesting things
}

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
    "i"
  );
  return re;
}
/**
 * A RegExp that requires the pattern at least twice. If you don't match that, you are not a candidate for later (I think).
 */
function getPatternValidationRegExp(
  pattern: string,
  unknownLength: number,
  minRepeats: number
): RegExp {
  const charGroups = getCharGroups(pattern);
  const op = getOptionalPart(charGroups);
  const cg = `(${charGroups.reverse().join("")})`;
  const up = `.{${unknownLength}}`;
  const re = new RegExp(
    `^(${cg}${up}?){${minRepeats},}(${op}){1}.{0,${unknownLength - 1}}$`,
    "i"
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
            repeatHint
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
      `patternList size: ${newPatterns.length} at charIndex ${charIndex} with maxUnknownSize ${maxUnknownSize}`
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
