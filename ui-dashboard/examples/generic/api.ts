import { MockAdapter } from '../../adapters/generic'
import type { ISystemAdapter } from '../../adapters/types'

// Swap MockAdapter for GenericAdapter('/api') to target a real backend
export const adapter: ISystemAdapter = new MockAdapter()
