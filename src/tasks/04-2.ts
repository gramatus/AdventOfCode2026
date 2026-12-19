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

type ComplexValue = { real: number; imaginary: number };
function getComplexX(k: number, n: number, direction: 1 | -1): ComplexValue {
  const angle = (direction * 2 * Math.PI * k) / n; // radians: k/N of a full turn
  const real = Math.cos(angle); // horizontal part
  const imaginary = Math.sin(angle); // the i part
  return { real, imaginary };
}
function nearestPowerOf2(n: number) {
  return 1 << (32 - Math.clz32(n));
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
function getComplexValueFromNumber(value: number): ComplexValue {
  return { real: value, imaginary: 0 };
}
function fftToValueForm(coefficients: number[]): ComplexValue[] {
  return fft(
    coefficients.map((c) => getComplexValueFromNumber(c)),
    1
  );
}
function fftToCoefficients(values: ComplexValue[]): number[] {
  return fft(values, -1).map((r) => Math.round(r.real / values.length));
}

/**
 * Remember this only looks at one of those polynomials...
 * @param coefficients the coefficients to turn into value form
 * @returns the value form that matches the coefficient form of the array
 */
function fft(coefficients: ComplexValue[], direction: 1 | -1): ComplexValue[] {
  const n = coefficients.length;
  if (n === 1) {
    return [coefficients[0]!];
  }
  const split = SplitCoefficients(coefficients);
  const evenValues = fft(split.evenPolynomials, direction);
  const oddValues = fft(split.oddPolynomials, direction);
  const result = new Array<ComplexValue>(n);
  // since (-x)² equals x², we only need to calculate the negative value once (the squared bit is already calculated)
  for (let k = 0; k < n / 2; k++) {
    // For points on the unit circle, squaring doubles the angle.
    // Or to put it another way: when you double the angle, the x value is the square of the x value at half the angle
    // Since we inside the fft are calculating only half of a polynomial (either the odd or even half),
    // the number of points are n/2 for the full polynomial. That means the X-values we get here are for the double angles, thus this is kinda the x-squared we want.
    // Or at least one level down (which is where we get "evenValues" and "oddValues") that is so.
    const x = getComplexX(k, n, direction);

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
  evenPolynomials: ComplexValue[];
  oddPolynomials: ComplexValue[];
};
function SplitCoefficients(
  parentPolynomial: ComplexValue[]
): SplitCoefficients {
  const evenPolynomials: ComplexValue[] = [];
  const oddPolynomials: ComplexValue[] = [];
  for (let i = 0; i < parentPolynomial.length; i = i + 2) {
    evenPolynomials.push(parentPolynomial[i]!);
    oddPolynomials.push(parentPolynomial[i + 1]!);
  }
  return { evenPolynomials, oddPolynomials };
}

function autoCorrelate(str_arr: number[]): number[] {
  // Compute nearest lower power of 2 for n in [1, 2**31-1]:
  const productLength = nearestPowerOf2(str_arr.length + str_arr.length - 1);
  const paddedArray1 = new Array<number>(productLength).fill(0);
  const paddedArray2 = new Array<number>(productLength).fill(0);
  for (let i = 0; i < str_arr.length; i++) {
    paddedArray1[i] = str_arr[i]!;
    paddedArray2[i] = str_arr[str_arr.length - 1 - i]!;
  }

  const productValues: ComplexValue[] = [];
  const valueForm1 = fftToValueForm(paddedArray1);
  const valueForm2 = fftToValueForm(paddedArray2);

  for (let k = 0; k < productLength; k++) {
    productValues.push(multiplyComplexValues(valueForm1[k]!, valueForm2[k]!));
  }
  return fftToCoefficients(productValues);
}

function getColorArray(str: string, color: Color): number[] {
  return str.split("").map((c) => (c === color ? 1 : 0));
}
function getNonWildcardArray(str: string): number[] {
  return str.split("").map((c) => (c !== "?" ? 1 : 0));
}
/** I still don't know how to get the actual pattern, but I don't think that matters for the puzzle... */
function getShortestValidPatternLength(str: string): number {
  const colorArrays = colors.map((c) => getColorArray(str, c));
  const knownPositionArray = getNonWildcardArray(str);

  const colorCorrelations = colorArrays.map((ca) => autoCorrelate(ca));
  const knownPositionCorrelation = autoCorrelate(knownPositionArray);
  const matchingPositions: number[] = [];
  const verdicts: number[] = [];
  for (let d = 0; d < str.length; d++) {
    const lagIndex = str.length - 1 + d;
    matchingPositions[d] = colorCorrelations
      .map((cc) => cc[lagIndex]!)
      .reduce((prev, n) => prev + n, 0);
    verdicts[d] = knownPositionCorrelation[lagIndex]! - matchingPositions[d]!;
  }
  let p = 1;
  while (p < str.length) {
    let allGood = true;
    for (let d = p; d < str.length; d += p) {
      if (verdicts[d]! > 0) {
        allGood = false;
        break;
      }
    }
    if (allGood) {
      break; // all values of d that is a multiple of p are good up to the end of str - this pattern matches
    }
    p++;
  }
  // logString(`The shortest possible p is ${p}`);
  // TODO: figure out the pattern... Or maybe not?
  return p;
}

for (const line of lines) {
  if (!line.trim()) continue; // empty line
  // Handle each line here, then add the result to sum
  sum = getShortestValidPatternLength(line);
}
logString("Result: " + sum);
