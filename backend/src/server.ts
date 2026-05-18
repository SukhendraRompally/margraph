import express from 'express'
import cors from 'cors'
import generateRouter from './routes/generate'
import scoutRouter from './routes/scout'
import reflectRouter from './routes/reflect'
import stylesRouter from './routes/styles'

const app = express()
const PORT = process.env.PORT ?? 3001

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : true // allow all origins in development

app.use(cors({ origin: allowedOrigins }))
app.use(express.json({ limit: '1mb' }))

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/generate', generateRouter)
app.use('/api/scout', scoutRouter)
app.use('/api/reflect', reflectRouter)
app.use('/api/styles', stylesRouter)

app.listen(PORT, () => {
  console.log(`Margraph backend running on port ${PORT}`)
})
