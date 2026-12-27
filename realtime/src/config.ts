import path from 'path'
import dotenv from 'dotenv'

// Load realtime/.env first, then fill missing keys from ../backend/.env for local dev
dotenv.config({ path: path.resolve(__dirname, '../.env') })
dotenv.config({ path: path.resolve(__dirname, '../../backend/.env') })

export const config = {
  port: Number(process.env.PORT || process.env.REALTIME_PORT || 1234),
  host: '0.0.0.0',
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || '',
  allowedOrigins: (process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  enableEvalHooks: process.env.ENABLE_EVAL_HOOKS === 'true',
  instanceId: `rt-${process.pid}-${Math.random().toString(36).slice(2, 8)}`,
}
