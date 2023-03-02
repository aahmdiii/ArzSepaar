export function ceilPrecised(number, precision) {
  var power = Math.pow(10, precision);

  return Math.ceil(number * power) / power;
}

export function Capitalize(str) {
  if (!str) return;
  return str.charAt(0).toUpperCase() + str.slice(1);
}
