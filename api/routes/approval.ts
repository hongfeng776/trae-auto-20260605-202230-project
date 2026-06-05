import { Router, type Request, type Response } from 'express'
import { applications, approvalNodes, operationRecords } from '../data/mock.js'

const router = Router()

router.get('/:id/nodes', (req: Request, res: Response): void => {
  const nodes = approvalNodes.filter(n => n.applicationId === req.params.id)
    .sort((a, b) => a.order - b.order)
  res.json({ success: true, data: nodes })
})

router.post('/:id/approve', (req: Request, res: Response): void => {
  const { operatorId, comment } = req.body
  if (!operatorId) {
    res.status(400).json({ success: false, error: '缺少操作人ID' })
    return
  }

  const app = applications.find(a => a.id === req.params.id)
  if (!app) {
    res.status(404).json({ success: false, error: '申请不存在' })
    return
  }

  const nodes = approvalNodes
    .filter(n => n.applicationId === app.id)
    .sort((a, b) => a.order - b.order)
  const activeNode = nodes.find(n => n.status === 'active')

  if (!activeNode) {
    res.status(400).json({ success: false, error: '没有待审批的节点' })
    return
  }

  const now = new Date().toISOString()
  activeNode.status = 'approved'
  activeNode.comment = comment || '同意'
  activeNode.operatedAt = now

  const nextNode = nodes.find(n => n.status === 'pending' && n.order > activeNode.order)
  if (nextNode) {
    nextNode.status = 'active'
    app.status = 'in_review'
  } else {
    app.status = 'approved'
  }
  app.updatedAt = now

  operationRecords.push({
    id: `rec-${Date.now()}`,
    applicationId: app.id,
    operatorId,
    action: '审批通过',
    detail: activeNode.comment,
    timestamp: now,
  })

  res.json({ success: true, data: { application: app, node: activeNode } })
})

router.post('/:id/reject', (req: Request, res: Response): void => {
  const { operatorId, comment } = req.body
  if (!operatorId) {
    res.status(400).json({ success: false, error: '缺少操作人ID' })
    return
  }

  const app = applications.find(a => a.id === req.params.id)
  if (!app) {
    res.status(404).json({ success: false, error: '申请不存在' })
    return
  }

  const nodes = approvalNodes
    .filter(n => n.applicationId === app.id)
    .sort((a, b) => a.order - b.order)
  const activeNode = nodes.find(n => n.status === 'active')

  if (!activeNode) {
    res.status(400).json({ success: false, error: '没有待审批的节点' })
    return
  }

  const now = new Date().toISOString()
  activeNode.status = 'rejected'
  activeNode.comment = comment || '驳回'
  activeNode.operatedAt = now
  app.status = 'rejected'
  app.updatedAt = now

  for (const node of nodes) {
    if (node.status === 'pending' || node.status === 'active') {
      if (node.id !== activeNode.id) {
        node.status = 'skipped'
      }
    }
  }

  operationRecords.push({
    id: `rec-${Date.now()}`,
    applicationId: app.id,
    operatorId,
    action: '审批驳回',
    detail: activeNode.comment,
    timestamp: now,
  })

  res.json({ success: true, data: { application: app, node: activeNode } })
})

router.post('/:id/withdraw', (req: Request, res: Response): void => {
  const { operatorId } = req.body
  if (!operatorId) {
    res.status(400).json({ success: false, error: '缺少操作人ID' })
    return
  }

  const app = applications.find(a => a.id === req.params.id)
  if (!app) {
    res.status(404).json({ success: false, error: '申请不存在' })
    return
  }

  const nodes = approvalNodes.filter(n => n.applicationId === app.id)
  const now = new Date().toISOString()

  for (const node of nodes) {
    if (node.status === 'active' || node.status === 'pending') {
      node.status = 'skipped'
    }
  }

  app.status = 'withdrawn'
  app.updatedAt = now

  operationRecords.push({
    id: `rec-${Date.now()}`,
    applicationId: app.id,
    operatorId,
    action: '撤回',
    detail: '申请人主动撤回',
    timestamp: now,
  })

  res.json({ success: true, data: app })
})

export default router
