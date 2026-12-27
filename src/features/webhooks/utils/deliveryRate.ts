/** How reliable the webhooks are overall. */
import { total } from '@/shared/utils/total'
import { ENDPOINTS } from '../api'

/** Average percentage delivered across all endpoints. */
export const deliveryRate = () => total(ENDPOINTS.map((endpoint) => endpoint.success)) / ENDPOINTS.length
