import 'server-only'

import { PayloadSDK } from '@payloadcms/sdk'
import type { UntypedPayloadTypes } from 'payload'

// API externa: slugs distintos al Payload local.
export const globalSdk = new PayloadSDK<UntypedPayloadTypes>({
  baseURL: process.env.EXTERNAL_API_BASE_URL || '',
  baseInit: {
    headers: {
      'Content-Type': 'application/json',
      token: process.env.EXTERNAL_API_KEY || '',
    },
  },
})
