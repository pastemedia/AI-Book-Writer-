import { AsyncLocalStorage } from 'node:async_hooks'

export const ownerId = 'owner'
const context = new AsyncLocalStorage()
export const accountId = () => context.getStore() || ownerId
export const asAccount = (id, action) => context.run(id, action)
