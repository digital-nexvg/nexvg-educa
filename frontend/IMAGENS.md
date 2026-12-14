# Imagens de Fundo - NEXVG Educação

## URLs de Imagens (Unsplash - Uso Livre)

As páginas de login utilizam imagens de alta qualidade do Unsplash, que são de uso livre com atribuição opcional.

### Mapeamento de Imagens

| Portal | Rota | Descrição | URL | Dimensões |
|--------|------|-----------|-----|-----------|
| **Aluno** | `/login/alunos` | Estudo | `https://images.unsplash.com/photo-1434030216411-0b793f4b4173` | 1200x1400 |
| **Professor** | `/login/professor` | Sala de aula | `https://images.unsplash.com/photo-1509062522246-3755977927d7` | 1200x1400 |
| **Responsável** | `/login/responsavel` | Família | `https://images.unsplash.com/photo-1511895426328-dc8714191300` | 1200x1400 |
| **Administração escolar** | `/login/admin` | Ambiente escolar | `https://images.unsplash.com/photo-1577896851231-70ef18881754` | 1600x1200 |
| **Administração NEXVG** | `/login/adminnex` | Dados e tecnologia | `https://images.unsplash.com/photo-1551288049-bebda4e38f71` | 1200x1200 |

## Implementação das Imagens

As imagens são carregadas diretamente via URL e aplicadas como background-image em CSS:

```css
background-image: url('https://images.unsplash.com/...');
background-size: cover;
background-position: center;
```

### Efeitos Aplicados

Uma camada escura sobre a imagem fixa melhora a legibilidade do formulário.

## Customização Futura

Para alterar as imagens, edite os arquivos de login em:
- `src/pages/login/StudentLogin.tsx`
- `src/pages/login/TeacherLogin.tsx`
- `src/pages/login/GuardianLogin.tsx`
- `src/pages/login/AdminLogin.tsx`
- `src/pages/login/NexAdminLogin.tsx`

Modifique a propriedade `backgroundImage` no componente `LoginLayout`:

```tsx
<LoginLayout
  title="Seu Título"
  backgroundImage="https://nova-url-da-imagem.com"
>
```

## Atribuições (Unsplash)

As imagens utilizadas são de fotógrafos no Unsplash:

- Fotos de educação
- Fotos de pessoas
- Fotos de tecnologia

Todas com licença Unsplash (livre para uso comercial e não-comercial).

## Alternativas

Você pode substituir as URLs por:

1. **Imagens locais** - Salvar em `src/assets/images/` e importar
2. **Outras URLs** - Usar outras fontes (Pexels, Pixabay, etc)
3. **Cores sólidas** - Usar gradientes em vez de imagens

Exemplo com gradiente:
```tsx
backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
```

## Performance

As imagens são carregadas do Unsplash e ajustadas ao espaço disponível com `cover`.
A disponibilidade depende da conexão e do serviço externo.
