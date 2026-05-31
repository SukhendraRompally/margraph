import { OpenAI } from 'openai'

export const azureClient = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY!,
  baseURL: 'https://api.deepseek.com',
})

export const DEPLOYMENT = process.env.DEEPSEEK_MODEL ?? 'deepseek-chat'
