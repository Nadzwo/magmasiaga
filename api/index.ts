// Vercel Function: the same Express app as server/index.ts, for /api/* only.
// Vercel serves the built client itself (see vercel.json).
import { createApp } from '../server/index.js';
import { MagmaClient } from '../server/magma.js';

// Access token only, never App ID / Secret Key: serverless instances start and stop
// often, and each one logging in would use up MAGMA's one login per hour.
export default createApp({ magma: new MagmaClient({ accessToken: process.env.MAGMA_ACCESS_TOKEN }) });
