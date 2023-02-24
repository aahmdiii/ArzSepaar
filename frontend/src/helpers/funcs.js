export function ceilPrecised(number, precision) {
  var power = Math.pow(10, precision);

  return Math.ceil(number * power) / power;
}
