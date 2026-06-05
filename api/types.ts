export interface User {
  id: string
  name: string
  roleId: string
  department: string
  avatar: string
}

export interface Role {
  id: string
  name: string
  description: string
}

export interface Permission {
  id: string
  code: string
  name: string
  module: string
}

export interface RolePermission {
  roleId: string
  permissionId: string
}

export type ApplicationType = '采购' | '请假' | '报销' | '合同' | '用印'
export type ApplicationStatus = 'pending' | 'in_review' | 'approved' | 'rejected' | 'withdrawn'
export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface Application {
  id: string
  title: string
  applicantId: string
  type: ApplicationType
  department: string
  status: ApplicationStatus
  priority: Priority
  createdAt: string
  updatedAt: string
  description: string
}

export type ApprovalNodeStatus = 'pending' | 'active' | 'approved' | 'rejected' | 'skipped'

export interface ApprovalNode {
  id: string
  applicationId: string
  name: string
  approverRole: string
  approverId: string | null
  status: ApprovalNodeStatus
  order: number
  comment: string | null
  operatedAt: string | null
}

export type OperationAction = '提交' | '审批通过' | '审批驳回' | '撤回' | '转交' | '加签' | '评论'

export interface OperationRecord {
  id: string
  applicationId: string
  operatorId: string
  action: OperationAction
  detail: string
  timestamp: string
}

export type AlertType = 'over_permission' | 'missing_approver' | 'empty_record' | 'timeout'
export type AlertSeverity = 'warning' | 'critical'

export interface Alert {
  id: string
  type: AlertType
  applicationId: string
  message: string
  severity: AlertSeverity
  createdAt: string
  resolved: boolean
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}
