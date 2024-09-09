export const changeCoinCode = (item:string) => {
  if (item === "BSC-USDC") item = "USDC";
  if (item === "BSC-USD") item = "USDT";
  return item;
}