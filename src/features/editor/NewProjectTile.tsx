'use client'

import { useState } from 'react'
import { ProjectType } from 'types'
import { useEditor } from './context'
import styles from './NewProjectTile.module.css'

interface Props {
  type: ProjectType
  label: string
}

// The last tile in a row while editing: creates a project in that row and opens it
const NewProjectTile = ({ type, label }: Props) => {
  const { api } = useEditor()
  const [isCreating, setIsCreating] = useState(false)

  const handleClick = async () => {
    const title = window.prompt(`Title for the new ${label.toLowerCase()} project`)?.trim()
    if (!title || !api) return

    setIsCreating(true)
    try {
      api.openProject(await api.createProject(type, title))
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <button type='button' className={styles.tile} disabled={isCreating} onClick={handleClick}>
      <span className={styles.plus} aria-hidden='true'>
        +
      </span>
      {isCreating ? 'Creating…' : `New ${label.toLowerCase()} project`}
    </button>
  )
}

export default NewProjectTile
