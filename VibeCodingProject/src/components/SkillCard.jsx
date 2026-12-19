import { ArrowUpRight, AudioLines, Eye, Hand, Moon, MoveUpRight, Palette, Sparkles, Music2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../data/catalog.js'

const skillIcons = {
  hand: Hand,
  eye: Eye,
  palette: Palette,
  music: Music2,
  audio: AudioLines,
  move: MoveUpRight,
  sparkle: Sparkles,
  moon: Moon,
}

export default function SkillCard({ skill }) {
  const Icon = skillIcons[skill.icon] ?? Sparkles

  return (
    <Link className="skill-card" to={`/skills/${skill.slug}`}>
      <div className={`skill-card__icon skill-card__icon--${skill.accent}`}><Icon size={21} strokeWidth={1.8} /></div>
      <div className="skill-card__topline">
        <span className={skill.category === 'premium' ? 'skill-tag skill-tag--premium' : 'skill-tag'}>{skill.category === 'premium' ? 'PREMIUM AI' : 'COMMON'}</span>
        <ArrowUpRight size={17} />
      </div>
      <h3>{skill.name}</h3>
      <p>{skill.description}</p>
      <div className="skill-card__bottom">
        <span>{skill.compatibility}</span>
        <strong>{formatPrice(skill.price)}</strong>
      </div>
    </Link>
  )
}
