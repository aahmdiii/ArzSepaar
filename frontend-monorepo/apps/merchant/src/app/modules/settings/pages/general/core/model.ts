export interface ITokenListItem {
  token: string,
  user: string,
  shop: string,
  created: string
}

export interface ITokenTable {
  count: number,
  tokenList: ITokenListItem[],
  isLoading: boolean
}
