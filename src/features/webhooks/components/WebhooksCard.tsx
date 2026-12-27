/** Whether webhooks are arriving. */
import '../styles/webhooks.css'
import { Card } from '@/shared/components/Card'
import { AlertIcon, CheckIcon, WebhookIcon } from '@/shared/components/Icons'
import { DELIVERIES, ENDPOINTS } from '../api'

/** Endpoints with their health, and recent deliveries. Endpoint addresses are text, not links. */
export function WebhooksCard() {
  return (
    <Card id="webhooks" title="Webhooks" icon={<WebhookIcon />}>
      <ul className="list">
        {ENDPOINTS.map((endpoint) => (
          <li key={endpoint.id}>
            <span className="list-text">
              <strong className="mono">{endpoint.url}</strong>
              <span>
                {endpoint.events} · {endpoint.success}% delivered
              </span>
            </span>
            <span className={`chip ${endpoint.healthy ? 'good' : 'bad'}`}>
              {endpoint.healthy ? <CheckIcon /> : <AlertIcon />}
              {endpoint.healthy ? 'Healthy' : 'Failing'}
            </span>
          </li>
        ))}
      </ul>
      <h3>Recent deliveries</h3>
      <ul className="list deliveries">
        {DELIVERIES.map((delivery) => (
          <li key={delivery.id}>
            <span className={`chip code ${delivery.code < 400 ? 'good' : 'bad'}`}>{delivery.code}</span>
            <span className="list-text">
              <strong className="mono">{delivery.event}</strong>
              <span>{delivery.target}</span>
            </span>
            <span className="list-end">
              <span>{delivery.time}</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
