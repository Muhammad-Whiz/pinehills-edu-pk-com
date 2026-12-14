import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[\d+\-\s()]{7,20}$/

// POST /api/admissions - public application submission
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return Response.json({ error: 'Invalid request body.' }, { status: 400 })
    }

    const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

    const fullName = str(body.fullName, 120)
    const email = str(body.email, 200).toLowerCase()
    const phone = str(body.phone, 20)
    const gender = str(body.gender, 20)
    const cnic = str(body.cnic, 20)
    const program = str(body.program, 80)
    const guardianName = str(body.guardianName, 120)
    const address = str(body.address, 400)
    const prevSchool = str(body.prevSchool, 200)
    const prevQualification = str(body.prevQualification, 120)
    const prevMarks = str(body.prevMarks, 60)

    const missing: string[] = []
    if (fullName.length < 3) missing.push('Full name')
    if (!EMAIL_RE.test(email)) missing.push('Email')
    if (!PHONE_RE.test(phone)) missing.push('Phone')
    if (!['Male', 'Female'].includes(gender)) missing.push('Gender')
    if (cnic.length < 5) missing.push('CNIC / Form-B')
    if (!program) missing.push('Program')
    if (guardianName.length < 3) missing.push('Guardian name')
    if (address.length < 5) missing.push('Address')
    if (prevSchool.length < 2) missing.push('Previous school')
    if (!prevQualification) missing.push('Qualification')
    if (!prevMarks) missing.push('Marks')

    if (missing.length) {
      return Response.json({ error: `Missing or invalid: ${missing.join(', ')}.` }, { status: 400 })
    }

    const ref = `PH-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

    const application = await db.application.create({
      data: {
        ref,
        fullName,
        email,
        phone,
        gender,
        dob: str(body.dob, 30) || null,
        cnic,
        program,
        guardianName,
        guardianPhone: str(body.guardianPhone, 20) || null,
        address,
        city: str(body.city, 80) || null,
        prevSchool,
        prevQualification,
        prevMarks,
        remarks: str(body.remarks, 1000) || null,
      },
    })

    return Response.json({
      ok: true,
      ref: application.ref,
      message: `Application received. Your reference number is ${application.ref}. Our admissions office will contact you.`,
    })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Submission failed. Please try again or call the admission office.' },
      { status: 500 }
    )
  }
}
