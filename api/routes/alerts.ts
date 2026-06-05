import { Router, type Request, type Response } from 'express'
import { alerts } from '../data/mock.js'

const router = Router()

router.get('/', (_req: Request, res: Response): void => {
  const unresolved = alerts.filter(a => !a.resolved)
  res.json({ success: true, data: unresolved })
})

export default router
