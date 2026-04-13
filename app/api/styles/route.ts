import { NextResponse } from 'next/server'
import { loadStyles } from '@/lib/styleModel'

export async function GET() {
  try {
    const styles = loadStyles()
    return NextResponse.json({ styles })
  } catch {
    return NextResponse.json({ error: 'Failed to load styles' }, { status: 500 })
  }
}
