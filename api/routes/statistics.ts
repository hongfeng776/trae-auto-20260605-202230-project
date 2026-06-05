import { Router, type Request, type Response } from 'express'
import { applications, operationRecords, alerts } from '../data/mock.js'

const router = Router()

function computeAvgDuration(): number {
  const approvedApps = applications.filter(a => a.status === 'approved')
  if (approvedApps.length === 0) return 0

  let totalHours = 0
  let count = 0
  for (const app of approvedApps) {
    const lastApprove = operationRecords
      .filter(r => r.applicationId === app.id && r.action === '审批通过')
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]

    if (lastApprove) {
      const created = new Date(app.createdAt).getTime()
      const approved = new Date(lastApprove.timestamp).getTime()
      totalHours += (approved - created) / (1000 * 60 * 60)
      count++
    }
  }

  return count > 0 ? Math.round((totalHours / count) * 10) / 10 : 0
}

router.get('/overview', (_req: Request, res: Response): void => {
  const pendingCount = applications.filter(a => a.status === 'pending' || a.status === 'in_review').length
  const approvedCount = applications.filter(a => a.status === 'approved').length
  const exceptionCount = alerts.filter(a => !a.resolved).length
  const avgDuration = computeAvgDuration()

  res.json({
    success: true,
    data: { pendingCount, approvedCount, exceptionCount, avgDuration },
  })
})

router.get('/trend', (_req: Request, res: Response): void => {
  const now = new Date()
  const trend = []

  for (let i = 29; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]

    const dayStart = new Date(dateStr + 'T00:00:00Z').getTime()
    const dayEnd = new Date(dateStr + 'T23:59:59Z').getTime()

    const approvedApps = applications.filter(a => {
      if (a.status !== 'approved') return false
      const lastApprove = operationRecords
        .filter(r => r.applicationId === a.id && r.action === '审批通过')
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
      if (!lastApprove) return false
      const t = new Date(lastApprove.timestamp).getTime()
      return t >= dayStart && t <= dayEnd
    })

    let totalHours = 0
    for (const app of approvedApps) {
      const lastApprove = operationRecords
        .filter(r => r.applicationId === app.id && r.action === '审批通过')
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
      if (lastApprove) {
        totalHours += (new Date(lastApprove.timestamp).getTime() - new Date(app.createdAt).getTime()) / (1000 * 60 * 60)
      }
    }

    trend.push({
      date: dateStr,
      completedCount: approvedApps.length,
      avgDuration: approvedApps.length > 0 ? Math.round((totalHours / approvedApps.length) * 10) / 10 : 0,
    })
  }

  res.json({ success: true, data: trend })
})

router.get('/distribution', (_req: Request, res: Response): void => {
  const statusMap = new Map<string, number>()
  for (const app of applications) {
    statusMap.set(app.status, (statusMap.get(app.status) || 0) + 1)
  }

  const data = Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }))
  res.json({ success: true, data })
})

router.get('/department', (_req: Request, res: Response): void => {
  const deptMap = new Map<string, { approved: number; rejected: number }>()
  for (const app of applications) {
    if (!deptMap.has(app.department)) {
      deptMap.set(app.department, { approved: 0, rejected: 0 })
    }
    const entry = deptMap.get(app.department)!
    if (app.status === 'approved') entry.approved++
    if (app.status === 'rejected') entry.rejected++
  }

  const data = Array.from(deptMap.entries()).map(([department, counts]) => ({
    department,
    ...counts,
  }))
  res.json({ success: true, data })
})

router.get('/exceptions', (_req: Request, res: Response): void => {
  const typeMap = new Map<string, number>()
  for (const alert of alerts) {
    if (!alert.resolved) {
      typeMap.set(alert.type, (typeMap.get(alert.type) || 0) + 1)
    }
  }

  const data = Array.from(typeMap.entries()).map(([type, count]) => ({ type, count }))
  res.json({ success: true, data })
})

export default router
