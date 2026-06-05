import { Router, type Request, type Response } from 'express'
import { applications } from '../data/mock.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  const { status, type, dept, q } = req.query
  let result = [...applications]

  if (status) {
    result = result.filter(a => a.status === status)
  }
  if (type) {
    result = result.filter(a => a.type === type)
  }
  if (dept) {
    result = result.filter(a => a.department === dept)
  }
  if (q) {
    const keyword = String(q).toLowerCase()
    result = result.filter(a =>
      a.title.toLowerCase().includes(keyword) ||
      a.description.toLowerCase().includes(keyword) ||
      a.id.toLowerCase().includes(keyword)
    )
  }

  res.json({ success: true, data: result })
})

router.get('/:id', (req: Request, res: Response): void => {
  const app = applications.find(a => a.id === req.params.id)
  if (!app) {
    res.status(404).json({ success: false, error: '申请不存在' })
    return
  }
  res.json({ success: true, data: app })
})

router.post('/', (req: Request, res: Response): void => {
  const { title, applicantId, type, department, priority, description } = req.body
  if (!title || !applicantId || !type || !department || !priority) {
    res.status(400).json({ success: false, error: '缺少必填字段' })
    return
  }

  const now = new Date().toISOString()
  const newApp = {
    id: `app-${String(applications.length + 1).padStart(3, '0')}`,
    title,
    applicantId,
    type,
    department,
    status: 'pending' as const,
    priority,
    createdAt: now,
    updatedAt: now,
    description: description || '',
  }
  applications.push(newApp)
  res.status(201).json({ success: true, data: newApp })
})

router.put('/:id', (req: Request, res: Response): void => {
  const idx = applications.findIndex(a => a.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ success: false, error: '申请不存在' })
    return
  }

  const app = applications[idx]
  const allowedFields = ['title', 'type', 'department', 'priority', 'description', 'status'] as const
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      (app as any)[field] = req.body[field]
    }
  }
  app.updatedAt = new Date().toISOString()

  res.json({ success: true, data: app })
})

export default router
