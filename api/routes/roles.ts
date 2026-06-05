import { Router, type Request, type Response } from 'express'
import { roles, permissions, rolePermissions, users, applications, alerts } from '../data/mock.js'

const router = Router()

router.get('/', (_req: Request, res: Response): void => {
  res.json({ success: true, data: roles })
})

router.get('/:id/permissions', (req: Request, res: Response): void => {
  const role = roles.find(r => r.id === req.params.id)
  if (!role) {
    res.status(404).json({ success: false, error: '角色不存在' })
    return
  }

  const permIds = rolePermissions
    .filter(rp => rp.roleId === role.id)
    .map(rp => rp.permissionId)
  const perms = permissions.filter(p => permIds.includes(p.id))

  res.json({ success: true, data: { role, permissions: perms } })
})

router.post('/permissions/check', (req: Request, res: Response): void => {
  const { userId, permissionCode } = req.body
  if (!userId || !permissionCode) {
    res.status(400).json({ success: false, error: '缺少userId或permissionCode' })
    return
  }

  const user = users.find(u => u.id === userId)
  if (!user) {
    res.status(404).json({ success: false, error: '用户不存在' })
    return
  }

  const perm = permissions.find(p => p.code === permissionCode)
  if (!perm) {
    res.status(404).json({ success: false, error: '权限不存在' })
    return
  }

  const role = roles.find(r => r.id === user.roleId)
  const hasPermission = rolePermissions.some(
    rp => rp.roleId === user.roleId && rp.permissionId === perm.id
  )

  if (!hasPermission) {
    alerts.push({
      id: `alert-${Date.now()}`,
      type: 'over_permission',
      applicationId: '',
      message: `${role?.name || '未知角色'}${user.name}尝试执行${perm.name}操作，越权访问`,
      severity: 'warning',
      createdAt: new Date().toISOString(),
      resolved: false,
    })
  }

  res.json({
    success: true,
    data: {
      hasPermission,
      roleInfo: role ? { id: role.id, name: role.name } : null,
    },
  })
})

export const applicationRoleRouter = Router()

applicationRoleRouter.get('/:id/role-permissions', (req: Request, res: Response): void => {
  const app = applications.find(a => a.id === req.params.id)
  if (!app) {
    res.status(404).json({ success: false, error: '申请不存在' })
    return
  }

  const applicant = users.find(u => u.id === app.applicantId)
  const applicantRole = applicant ? roles.find(r => r.id === applicant.roleId) : null

  const nodes = [] as Array<{
    roleId: string
    roleName: string
    permissions: typeof permissions
  }>

  const seenRoles = new Set<string>()
  const applicantPermIds = applicantRole
    ? rolePermissions.filter(rp => rp.roleId === applicantRole.id).map(rp => rp.permissionId)
    : []

  if (applicantRole && !seenRoles.has(applicantRole.id)) {
    seenRoles.add(applicantRole.id)
    nodes.push({
      roleId: applicantRole.id,
      roleName: applicantRole.name,
      permissions: permissions.filter(p => applicantPermIds.includes(p.id)),
    })
  }

  res.json({
    success: true,
    data: {
      application: app,
      applicantRole: applicantRole ? { id: applicantRole.id, name: applicantRole.name } : null,
      applicantPermissions: permissions.filter(p => applicantPermIds.includes(p.id)),
      relatedRoles: nodes,
    },
  })
})

export default router
