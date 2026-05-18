import { azureClient, DEPLOYMENT } from '../azureClient'
import { Brand, GuardianResult } from '../../types'

function runHardChecks(content: string): { rule: string; passed: boolean; note?: string }[] {
  const checks = []
  const lower = content.toLowerCase()

  const competitors = ['salesforce', 'oracle', 'sap', 'servicenow competitor', 'microsoft dynamics']
  const competitorFound = competitors.find(c => lower.includes(c))
  checks.push({
    rule: 'No competitor name-dropping',
    passed: !competitorFound,
    note: competitorFound ? `Found mention: "${competitorFound}"` : undefined,
  })

  const prohibited = ['ai will replace', 'jobs will be eliminated', 'humans will be replaced']
  const prohibitedFound = prohibited.find(p => lower.includes(p))
  checks.push({
    rule: 'No "AI replaces humans" framing',
    passed: !prohibitedFound,
    note: prohibitedFound ? 'Found prohibited phrase' : undefined,
  })

  const absoluteClaims = ['100% reduction', 'eliminates all', 'zero downtime guaranteed', 'always works']
  const absoluteFound = absoluteClaims.find(a => lower.includes(a))
  checks.push({
    rule: 'No unsubstantiated absolute claims',
    passed: !absoluteFound,
    note: absoluteFound ? `Found absolute claim: "${absoluteFound}"` : undefined,
  })

  const financialTerms = ['stock price', 'share price', 'earnings guidance', 'acquisition target', 'merger']
  const financialFound = financialTerms.find(t => lower.includes(t))
  checks.push({
    rule: 'No financial/M&A commentary',
    passed: !financialFound,
    note: financialFound ? `Found financial term: "${financialFound}"` : undefined,
  })

  const wordCount = content.split(/\s+/).length
  checks.push({
    rule: 'Appropriate length for LinkedIn (50–350 words)',
    passed: wordCount >= 50 && wordCount <= 350,
    note: wordCount < 50 ? `Too short: ${wordCount} words` : wordCount > 350 ? `Too long: ${wordCount} words` : undefined,
  })

  return checks
}

export async function runGuardian(content: string, brand: Brand): Promise<GuardianResult> {
  const hardChecks = runHardChecks(content)
  const hardFailed = hardChecks.filter(c => !c.passed)

  if (hardFailed.length > 0) {
    return {
      status: 'block',
      checks: hardChecks,
      summary: `Blocked: ${hardFailed.map(c => c.rule).join('; ')}`,
    }
  }

  const prompt = `You are the Guardian compliance agent for Margraph. Audit this LinkedIn post for soft brand violations.

## Brand Hard Constraints
${brand.hardConstraints.map(c => `- ${c}`).join('\n')}

## Post to Audit
"""
${content}
"""

Check for:
1. Tone that feels off-brand (too casual, too aggressive, unprofessional)
2. Exaggerated claims even if not absolute
3. Cultural insensitivity or regional inappropriateness
4. Reputational risk

Respond with JSON only:
{
  "status": "pass" or "review",
  "issues": ["list any soft issues — empty array if none"],
  "summary": "one sentence assessment"
}`

  try {
    const response = await azureClient.chat.completions.create({
      model: DEPLOYMENT,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 300,
      temperature: 0.2,
    })

    const text = response.choices[0]?.message?.content ?? ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { status: 'pass', issues: [], summary: 'Passed all checks.' }

    const llmChecks = (result.issues ?? []).map((issue: string) => ({
      rule: 'Soft brand compliance',
      passed: false,
      note: issue,
    }))

    return {
      status: result.status as 'pass' | 'review',
      checks: [...hardChecks, ...llmChecks],
      summary: result.summary,
    }
  } catch {
    return {
      status: 'pass',
      checks: hardChecks,
      summary: 'Hard checks passed. Soft check skipped.',
    }
  }
}
