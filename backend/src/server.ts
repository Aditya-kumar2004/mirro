import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { db, initDatabase } from './db'
import subscribeRouter from './routes/subscribe'
import authRouter from './routes/auth'
import workspacesRouter from './routes/workspaces'
import boardsRouter from './routes/boards'
import versionsRouter from './routes/versions'
import notificationsRouter from './routes/notifications'
import commentsRouter from './routes/comments'
import aiRouter from './routes/ai'
import onboardingRouter from './routes/onboarding'
import evalRouter from './routes/eval'
import {
  invitationsRouter,
  workspaceMembersRouter,
} from './routes/members'

dotenv.config()

const app = express()
const PORT = Number(process.env.PORT || process.env.API_PORT || 5000)
const HOST = '0.0.0.0'
const rawOrigins = process.env.FRONTEND_URL || 'http://localhost:5173'
const allowedOrigins = rawOrigins
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean)

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server / curl / health checks with no Origin header
      if (!origin) return callback(null, true)
      const normalized = origin.replace(/\/+$/, '')
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true)
      }
      return callback(new Error(`CORS blocked origin: ${origin}`))
    },
    credentials: true,
  })
)
app.use(express.json())

// Health check (verifies PostgreSQL connectivity for Render health probes)
app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({
      status: 'ok',
      service: 'mirro-backend',
      database: 'connected',
      evalHooksEnabled: process.env.ENABLE_EVAL_HOOKS === 'true',
    })
  } catch (err) {
    res.status(503).json({
      status: 'error',
      service: 'mirro-backend',
      database: 'disconnected',
      message: (err as Error).message,
    })
  }
})

// Subscribe, Auth & Workspaces routes
app.use('/api/subscribe', subscribeRouter)
app.use('/api/auth', authRouter)
app.use('/api/workspaces', workspacesRouter)
app.use('/api/workspaces', workspaceMembersRouter)
app.use('/api/invitations', invitationsRouter)
// Feature-flag gate eval routes BEFORE /api/boards routers so disabled hooks always return 404
app.use(['/api/eval', '/api/boards/:boardId/objects'], (_req, res, next) => {
  if (process.env.ENABLE_EVAL_HOOKS !== 'true') {
    res.status(404).json({ message: 'Not Found' })
    return
  }
  next()
})

app.use('/api/boards', boardsRouter)
app.use('/api/boards', versionsRouter)
app.use('/api/boards', commentsRouter)
app.use('/api/boards', aiRouter)
app.use('/api/notifications', notificationsRouter)
app.use('/api/onboarding', onboardingRouter)
app.use('/api', evalRouter)

async function startServer() {
  try {
    await initDatabase()
    const server = app.listen(PORT, HOST, () => {
      console.log(`Mirro backend running on http://${HOST}:${PORT}`)
    })

    const shutdown = () => {
      console.log('Shutting down Mirro backend...')
      server.close(async () => {
        await db.end().catch(() => {})
        process.exit(0)
      })
    }
    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

startServer()
