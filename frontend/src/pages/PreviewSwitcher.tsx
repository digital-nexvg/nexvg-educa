import { useNavigate } from 'react-router-dom'

interface PreviewSwitcherProps {
  current: string
}

export function PreviewSwitcher({ current }: PreviewSwitcherProps) {
  const navigate = useNavigate()

  return (
    <label className="preview-switcher">
      <span>Visualizar painel</span>
      <select aria-label="Visualizar painel" value={current} onChange={(event) => navigate(`/previsualizacao/${event.target.value}`)}>
        <option value="adminnex">Administração NEXVG</option>
        <option value="admin">Administração escolar</option>
        <option value="professor">Professor</option>
        <option value="alunos">Aluno</option>
        <option value="responsavel">Responsável</option>
      </select>
    </label>
  )
}
