import { Router, type Request, type Response } from 'express'
import { operationRecords } from '../data/mock.js'

const router = Router()

router.get('/:id/records', (req: Request, res: Response): void => {
  const records = operationRecords
    .filter(r => r.applicationId === req.params.id)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  res.json({ success: true, data: records })
})

router.post('/:id/records', (req: Request, res: Response): void => {
  const { operatorId, action, detail } = req.body
  if (!operatorId || !action) {
    res.status(400).json({ success: false, error: '缺少操作人ID或操作类型' })
    return
  }

  const record = {
    id: `rec-${Date.now()}`,
    applicationId: req.params.id,
    operatorId,
    action,
    detail: detail || '',
    timestamp: new Date().toISOString(),
  }
  operationRecords.push(record)
  res.status(201).json({ success: true, data: record })
})

export default router
