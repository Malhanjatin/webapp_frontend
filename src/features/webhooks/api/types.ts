/** What an endpoint and a delivery are. */

export interface Endpoint {
  id: string
  url: string
  events: string
  /** Percentage of deliveries that succeeded. */
  success: number
  healthy: boolean
}

export interface Delivery {
  id: string
  event: string
  target: string
  /** HTTP status the endpoint answered with. */
  code: number
  time: string
}
