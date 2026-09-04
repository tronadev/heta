export interface QueryParam {
  key: string
  value: string
}

export interface ParsedUrlParts {
  scheme: string
  host: string
  port: string
  path: string
  queryParams: QueryParam[]
  fragment: string
}
