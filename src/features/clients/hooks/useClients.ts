/** Holds the client list. The place to load it from the backend later. */
import { useState } from 'react'
import { type Client, CLIENTS, type NewClient } from '../api'

/**
 * The client list and how to add to it. Kept in memory for now, so a reload resets it.
 *
 * @returns The clients, the id of the newest one, and addClient.
 */
export function useClients() {
  const [clients, setClients] = useState(CLIENTS)
  /** The client just created, so that lists can highlight it. */
  const [newestId, setNewestId] = useState<string>()

  /** Puts a new client at the top of the list. */
  function addClient(input: NewClient) {
    const client: Client = {
      ...input,
      id: `new-${clients.length + 1}`,
      status: 'active',
      billedOn: 'Just now',
      method: 'Card on file',
    }
    setClients([client, ...clients])
    setNewestId(client.id)
  }

  return { clients, newestId, addClient }
}
