// Shared client-side helpers, formatters and types for the admin CMS pages.

export const APP_STATUSES = ['NEW', 'REVIEWING', 'ACCEPTED', 'REJECTED'] as const
export type AppStatus = (typeof APP_STATUSES)[number]

const STATUS_STYLES: Record<AppStatus, string> = {
  NEW: 'border-gold/60 bg-gold/10 text-gold-3',
  REVIEWING: 'border-pine-700/40 bg-sand text-pine-800',
  ACCEPTED: 'border-pine-600/50 bg-pine-600/10 text-pine-700',
  REJECTED: 'border-maroon/40 bg-maroon/10 text-maroon',
}

export function statusStyle(status: string): string {
  return (APP_STATUSES as readonly string[]).includes(status)
    ? STATUS_STYLES[status as AppStatus]
    : 'border-line-light bg-sand text-pine-800'
}

export function isAppStatus(value: string): value is AppStatus {
  return (APP_STATUSES as readonly string[]).includes(value)
}

export async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: 'no-store',
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  })
  const data: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${res.status}`
    throw new Error(message)
  }
  return data as T
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '-'
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '-'
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatMoney(value: number | null | undefined): string {
  return typeof value === 'number' ? `Rs ${value.toLocaleString('en-PK')}` : '-'
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// ---------- API row types (Prisma rows serialized to JSON) ----------

export interface ApplicationRow {
  id: string
  ref: string
  fullName: string
  email: string
  phone: string
  gender: string
  dob: string | null
  cnic: string
  program: string
  guardianName: string
  guardianPhone: string | null
  address: string
  city: string | null
  prevSchool: string
  prevQualification: string
  prevMarks: string
  remarks: string | null
  status: string
  createdAt: string
  updatedAt: string
}

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  perPage: number
  pages: number
}

export interface MessageRow {
  id: string
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
  read: boolean
  createdAt: string
}

export interface SubscriberRow {
  id: string
  email: string
  createdAt: string
}

export interface ContentRow {
  id: string
  key: string
  value: string
  updatedAt: string
}

export interface ProgramRow {
  id: string
  slug: string
  title: string
  department: string
  level: string
  duration: string
  eligibility: string
  ageLimit: string | null
  intakes: string | null
  feeTotal: number | null
  feeNote: string | null
  description: string
  careers: string | null
  image: string
  order: number
  published: boolean
  createdAt: string
}

export interface FacultyRow {
  id: string
  name: string
  role: string
  title: string | null
  department: string | null
  bio: string | null
  photo: string | null
  initials: string | null
  isLeader: boolean
  order: number
  published: boolean
}

export interface NewsRow {
  id: string
  slug: string
  title: string
  category: string
  excerpt: string
  body: string
  readMins: number
  image: string | null
  author: string
  date: string
  published: boolean
  createdAt: string
}

export interface GalleryRow {
  id: string
  title: string
  category: string
  image: string
  order: number
}

export interface OverviewData {
  counts: {
    applications: number
    newApplications: number
    messages: number
    unreadMessages: number
    subscribers: number
    programs: number
    news: number
    gallery: number
  }
  statusGroups: { status: string; count: number }[]
  recentApplications: {
    id: string
    ref: string
    fullName: string
    program: string
    status: string
    createdAt: string
  }[]
}
