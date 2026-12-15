export type SchoolClass = { id: string; name: string; gradeLevel: { name: string }; academicYear: { name: string } }

export function hasName(value: unknown): value is { name: string } {
  return typeof value === 'object' && value !== null && 'name' in value && typeof value.name === 'string'
}

export function isClass(value: unknown): value is SchoolClass {
  return hasName(value) && 'id' in value && typeof value.id === 'string' &&
    'gradeLevel' in value && hasName(value.gradeLevel) && 'academicYear' in value && hasName(value.academicYear)
}

export async function load(path: string): Promise<unknown> {
  const response = await fetch(path, { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) throw new Error('Não foi possível carregar os dados. Verifique sua sessão.')
  return response.json()
}
