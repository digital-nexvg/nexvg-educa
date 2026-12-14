import { useEffect, useState } from 'react'

interface Assignment {
  id: string
  subject: { name: string }
  class: { name: string; academicYear: { name: string } }
}

export function TeacherClasses() {
  const [assignments, setAssignments] = useState<Assignment[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v1/teacher/classes', { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Não foi possível carregar as turmas.')
        const data: unknown = await response.json()
        if (typeof data !== 'object' || data === null || !('assignments' in data) || !Array.isArray(data.assignments) ||
            !data.assignments.every((item: unknown) =>
              typeof item === 'object' && item !== null && 'id' in item && typeof item.id === 'string' &&
              'subject' in item && typeof item.subject === 'object' && item.subject !== null &&
              'name' in item.subject && typeof item.subject.name === 'string' &&
              'class' in item && typeof item.class === 'object' && item.class !== null &&
              'name' in item.class && typeof item.class.name === 'string' &&
              'academicYear' in item.class && typeof item.class.academicYear === 'object' &&
              item.class.academicYear !== null && 'name' in item.class.academicYear &&
              typeof item.class.academicYear.name === 'string')) throw new Error('Resposta inválida ao carregar turmas.')
        setAssignments(data.assignments)
      })
      .catch((failure: unknown) => { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Erro ao carregar turmas.') })
    return () => controller.abort()
  }, [])

  return <section className="admin-card portal-table-card">
    {error ? <p role="alert">{error}</p> : assignments === null ? <p role="status">Carregando turmas...</p>
      : assignments.length === 0 ? <p>Nenhuma turma atribuída.</p>
        : <ul>{assignments.map((item) => <li key={item.id}>{item.class.name} — {item.subject.name} — {item.class.academicYear.name}</li>)}</ul>}
  </section>
}
