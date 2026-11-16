import { useState } from 'react'
import SignatoryLayout from './SignatoryLayout.jsx'
import SIG1 from './SIG1.jsx'
import SIG2 from './SIG2.jsx'
import SIG3 from './SIG3.jsx'
import SIG5 from './SIG-5.jsx'
import demoStudents from './mockStudents.js'
import './signatory-responsive.css'

const currentUser = {
  firstName: 'Maria',
  lastName: 'Santos',
  title: 'Prof.',
  role: 'PROGRAM CHAIR',
}

export default function SignatoryApp() {
  const [activePage, setActivePage] = useState('SIG1')
  const [notifications, setNotifications] = useState([])
  const [students, setStudents] = useState(() => demoStudents.map((student) => ({
    ...student,
    proofStatus: student.proof ? 'submitted' : student.status === 'Deficiency' ? 'pending' : null,
    steps: Array.from({ length: 6 }, (_, index) => student.status === 'Cleared' || index < 3),
    validated: false,
  })))

  const profileName = `${currentUser.title} ${currentUser.firstName} ${currentUser.lastName}`

  const addNotification = ({ title, desc }) => {
    setNotifications((current) => [
      {
        id: crypto.randomUUID(),
        title,
        desc,
        time: 'Just now',
        group: 'TODAY',
        unread: true,
      },
      ...current,
    ])
  }

  const markNotificationAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification,
      ),
    )
  }

  const markAllNotificationsAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, unread: false })),
    )
  }

  const updateStudent = (id, updates) => {
    const student = students.find((item) => item.id === id)
    if (!student) return

    let title = 'Clearance Record Updated'
    let desc = `${student.name}'s clearance record was updated.`
    if (updates.proofStatus === 'resolved') {
      title = 'Settlement Proof Approved'
      desc = `Settlement proof for ${student.name} was approved.`
    } else if (updates.proofStatus === 'submitted') {
      title = 'Settlement Proof Submitted'
      desc = `Settlement proof for ${student.name} was submitted for review.`
    } else if (updates.validated !== undefined) {
      title = updates.validated ? 'Enrollment Validated' : 'Enrollment Validation Removed'
      desc = updates.validated
        ? `${student.name}'s enrollment was validated.`
        : `${student.name}'s enrollment validation was removed.`
    } else if (updates.status === 'Cleared') {
      title = 'Clearance Approved'
      desc = `${student.name}'s clearance was approved.`
    } else if (updates.status === 'Deficiency') {
      title = 'Deficiency Flagged'
      desc = `${student.name}'s clearance was flagged for a deficiency.`
    }

    addNotification({ title, desc })
    setStudents((current) => current.map((student) => {
      if (student.id !== id) return student

      const updatedStudent = { ...student, ...updates }
      if (updates.status === 'Cleared') {
        updatedStudent.steps = student.steps.map((cleared, index) => cleared || index === 3)
        if (student.proofStatus === 'submitted') updatedStudent.proofStatus = 'resolved'
        if (student.fee !== '—') updatedStudent.resolvedAmount = student.fee
        updatedStudent.fee = '—'
        updatedStudent.proofDetails = ''
        updatedStudent.note = ''
      } else if (updates.status === 'Deficiency' && updates.proofStatus === undefined) {
        updatedStudent.proof = false
        updatedStudent.proofStatus = 'pending'
      }

      return updatedStudent
    }))
  }

  let page
  switch (activePage) {
    case 'SIG2':
      page = <SIG2 students={students} onUpdateStudent={updateStudent} />
      break
    case 'SIG3':
      page = <SIG3 students={students} onUpdateStudent={updateStudent} />
      break
    case 'SIG5':
      page = <SIG5 students={students} onUpdateStudent={updateStudent} />
      break
    case 'SIG1':
    default:
      page = (
        <SIG1
          profile={currentUser}
          students={students}
          onUpdateStudent={updateStudent}
          onNavigateToQueue={() => setActivePage('SIG2')}
        />
      )
  }

  return (
    <SignatoryLayout
      activePage={activePage}
      onSelectPage={setActivePage}
      profile={{ ...currentUser, displayName: profileName }}
      notifications={notifications}
      onAddNotification={addNotification}
      onMarkNotificationRead={markNotificationAsRead}
      onMarkAllNotificationsRead={markAllNotificationsAsRead}
    >
      {page}
    </SignatoryLayout>
  )
}
