// Planck spectral exitance integrated at 20 nm intervals using sampled
// photopic sensitivities.
const V_LAMBDA = [0.0004, 0.004, 0.023, 0.06, 0.139, 0.323, 0.71, 0.954, 0.995, 0.87, 0.631, 0.381, 0.175, 0.061, 0.017, 0.0041, 0.00105, 0.00025, 0.00006]
export function thermalLumens(temp: number, area: number) {
  return 683 * area * V_LAMBDA.reduce((sum, sensitivity, i) => {
    const wavelength = (400 + 20 * i) * 1e-9
    return sum + sensitivity * 3.74177e-16 * 2e-8 / (wavelength ** 5 * Math.expm1(0.0143878 / (wavelength * temp)))
  }, 0)
}
