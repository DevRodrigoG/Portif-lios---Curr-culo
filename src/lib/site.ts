/**
 * Conteúdo do currículo de Rodrigo G. Muniz Filho.
 * Edite este arquivo para atualizar as informações exibidas no portfólio público.
 */
export const site = {
  name: 'Rodrigo G. Muniz Filho',
  shortName: 'Rodrigo Muniz',
  role: 'Analista de Sistemas',
  headline: 'Desenvolvedor Web',
  description:
    'Portfólio de Rodrigo G. Muniz Filho — Analista de Sistemas e Desenvolvedor Web em Olinda/PE. Projetos, experiência e formação.',
  summary:
    'Desenvolvedor Web e profissional de Tecnologia da Informação com experiência em desenvolvimento de sistemas, suporte técnico e administração de ambientes corporativos. Atuo na criação, manutenção e otimização de aplicações web utilizando PHP, JavaScript, HTML, CSS e MySQL, além de possuir vivência em infraestrutura, atendimento ao usuário e resolução de incidentes. Formado em Análise e Desenvolvimento de Sistemas, busco oportunidades que permitam aplicar meus conhecimentos técnicos, desenvolver soluções inovadoras e agregar valor aos projetos e às organizações.',
  photo: '/img/rodrigo.jpg',
  resumePdf: '/curriculo-rodrigo-muniz.pdf',
  contact: {
    phone: '+55 81 98904-3600',
    phoneHref: 'tel:+5581989043600',
    whatsappHref: 'https://wa.me/5581989043600',
    email: 'rodrigogminiz@gmail.com',
    location: 'Bultrins, Olinda/PE',
    linkedin: 'https://www.linkedin.com/in/rodrigogmunizfilho/',
  },
  hardSkills: ['PHP', 'JavaScript', 'HTML', 'CSS', 'MySQL', 'Active Directory'],
  softSkills: [
    'Proatividade',
    'Trabalho em equipe',
    'Comunicação eficaz',
    'Resolução de problemas',
    'Adaptabilidade e resiliência',
    'Organização',
    'Aprendizado contínuo',
    'Comprometimento',
  ],
  languages: [{ name: 'Inglês', level: 'Técnico' }],
}

export type Experience = {
  company: string
  allocation?: string
  role: string
  period: string
  current?: boolean
  highlights: string[]
}

export const experiences: Experience[] = [
  {
    company: 'RM Terceirização',
    allocation: 'alocado na CONDEPE/FIDEM',
    role: 'Desenvolvedor Web (Terceirizado)',
    period: '08/2025 — Atual',
    current: true,
    highlights: [
      'Desenvolvimento e manutenção de sistemas internos utilizando PHP, JavaScript, HTML, CSS e MySQL.',
      'Análise, correção e implementação de melhorias em aplicações corporativas.',
      'Reestruturação e otimização de sistemas visando maior desempenho, usabilidade e eficiência operacional.',
      'Administração e gerenciamento de sistemas internos, garantindo disponibilidade e funcionamento adequado.',
      'Levantamento de requisitos e apoio na definição de soluções tecnológicas para demandas institucionais.',
      'Atendimento, análise e resolução de chamados técnicos, prestando suporte aos usuários e às áreas de negócio.',
      'Participação em projetos de desenvolvimento e evolução de sistemas voltados à modernização dos processos internos.',
    ],
  },
  {
    company: 'RM Terceirização',
    allocation: 'alocado na CONDEPE/FIDEM',
    role: 'Suporte Técnico (Terceirizado)',
    period: '04/2025 — 08/2025',
    highlights: [
      'Suporte técnico presencial e remoto aos usuários, com diagnóstico e resolução de incidentes de hardware e software.',
      'Instalação, configuração e manutenção de sistemas operacionais, aplicativos corporativos e equipamentos de informática.',
      'Atendimento e gerenciamento de chamados técnicos, garantindo prazos e níveis de serviço estabelecidos.',
      'Apoio na administração do ambiente de TI, assegurando o funcionamento adequado dos recursos tecnológicos.',
      'Orientação aos usuários quanto à utilização de sistemas e ferramentas corporativas.',
      'Manutenção preventiva e corretiva em computadores, impressoras e demais equipamentos de TI.',
    ],
  },
  {
    company: 'LAFEPE',
    role: 'Estagiário de Tecnologia da Informação',
    period: '02/2025 — 03/2025',
    highlights: [
      'Cadastro, gerenciamento e manutenção de usuários no ambiente de domínio corporativo.',
      'Suporte técnico aos colaboradores em demandas de hardware, software e acesso aos sistemas.',
      'Instalação, configuração e atualização de sistemas operacionais, aplicativos e ferramentas corporativas.',
      'Manutenção preventiva e corretiva de computadores e equipamentos de informática.',
      'Apoio às atividades da equipe de TI, contribuindo para a disponibilidade da infraestrutura tecnológica.',
      'Atendimento aos usuários, orientando sobre a utilização adequada dos recursos e sistemas corporativos.',
    ],
  },
]

export type Education = {
  title: string
  institution: string
  period: string
  kind: 'graduação' | 'curso'
}

export const education: Education[] = [
  {
    title: 'Superior de Tecnologia em Análise e Desenvolvimento de Sistemas',
    institution: 'UNOPAR',
    period: '01/2023 — 06/2025',
    kind: 'graduação',
  },
  {
    title: 'Estruturas de Dados em Python',
    institution: 'UNOPAR',
    period: '07/2024',
    kind: 'curso',
  },
  {
    title: 'Aprendendo com Python',
    institution: 'ENAP',
    period: '07/2024',
    kind: 'curso',
  },
  {
    title: 'Big Data em Apoio à Tomada de Decisão',
    institution: 'ENAP',
    period: '05/2024',
    kind: 'curso',
  },
  {
    title: 'Assistente Administrativo',
    institution: 'SENAC',
    period: '03/2022',
    kind: 'curso',
  },
]

export function pageMeta(title: string, description: string) {
  const fullTitle = `${title} | ${site.name}`
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
    ],
  }
}
