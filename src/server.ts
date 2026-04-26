// src/server.ts

import { createApp } from './app'

const PORT = process.env.PORT ?? 3000

const app = createApp()

app.listen(PORT, () => {
  console.info(`✓ Task API rodando em http://localhost:${PORT}`)
  console.info(`✓ Health check: http://localhost:${PORT}/health`)
})
