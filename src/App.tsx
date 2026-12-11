import { useState } from 'react'
import './App.css'

const GRID_SIZE = 9

type Board = string[][]
type ValidationStatus = 'idle' | 'valid' | 'invalid'

const createEmptyBoard = (): Board =>
  Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(''))

const findConflicts = (board: Board): Set<string> => {
  const conflicts = new Set<string>()

  const markDuplicates = (entries: Array<{ value: string; key: string }>) => {
    const seen = new Map<string, string[]>()
    for (const { value, key } of entries) {
      if (!value) continue
      const list = seen.get(value) ?? []
      list.push(key)
      seen.set(value, list)
    }
    for (const keys of seen.values()) {
      if (keys.length > 1) {
        keys.forEach((k) => conflicts.add(k))
      }
    }
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    markDuplicates(
      board[r].map((value, c) => ({ value, key: `${r}-${c}` }))
    )
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    markDuplicates(
      Array.from({ length: GRID_SIZE }, (_, r) => ({
        value: board[r][c],
        key: `${r}-${c}`,
      }))
    )
  }

  for (let boxRow = 0; boxRow < 3; boxRow++) {
    for (let boxCol = 0; boxCol < 3; boxCol++) {
      const boxEntries: Array<{ value: string; key: string }> = []
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          const r = boxRow * 3 + dr
          const c = boxCol * 3 + dc
          boxEntries.push({ value: board[r][c], key: `${r}-${c}` })
        }
      }
      markDuplicates(boxEntries)
    }
  }

  return conflicts
}

function App() {
  const [board, setBoard] = useState<Board>(createEmptyBoard)
  const [conflicts, setConflicts] = useState<Set<string>>(new Set())
  const [status, setStatus] = useState<ValidationStatus>('idle')

  const handleCellChange = (row: number, col: number, rawValue: string) => {
    let nextValue = ''
    if (rawValue === '') {
      nextValue = ''
    } else if (/^[1-9]$/.test(rawValue)) {
      nextValue = rawValue
    } else if (rawValue.length > 1 && /^[1-9]$/.test(rawValue.slice(-1))) {
      nextValue = rawValue.slice(-1)
    } else {
      return
    }

    setBoard((prev) =>
      prev.map((r, rIdx) =>
        rIdx === row ? r.map((cell, cIdx) => (cIdx === col ? nextValue : cell)) : r
      )
    )
    setConflicts(new Set())
    setStatus('idle')
  }

  const handleValidate = () => {
    const found = findConflicts(board)
    setConflicts(found)
    setStatus(found.size === 0 ? 'valid' : 'invalid')
  }

  const handleClear = () => {
    setBoard(createEmptyBoard())
    setConflicts(new Set())
    setStatus('idle')
  }

  return (
    <main className="app-container">
      <section className="validator-card">
        <h1 className="title">Sudoku Validator</h1>
        <p className="description">Enter numbers 1-9 and validate the board.</p>

        <div className="board" role="grid" aria-label="Sudoku board">
          {board.map((row, rIdx) =>
            row.map((value, cIdx) => {
              const key = `${rIdx}-${cIdx}`
              const isConflict = conflicts.has(key)
              const boxClasses = [
                'cell',
                isConflict ? 'conflict' : '',
                cIdx === 2 || cIdx === 5 ? 'box-right' : '',
                rIdx === 2 || rIdx === 5 ? 'box-bottom' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <input
                  key={key}
                  type="text"
                  inputMode="numeric"
                  aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}`}
                  className={boxClasses}
                  value={value}
                  onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                />
              )
            })
          )}
        </div>

        <div className="actions">
          <button type="button" className="btn btn-validate" onClick={handleValidate}>
            Validate
          </button>
          <button type="button" className="btn btn-clear" onClick={handleClear}>
            Clear
          </button>
        </div>

        {status === 'valid' && (
          <p className="status-message valid" role="status">
            <span aria-hidden="true">✅</span> Sudoku is valid so far!
          </p>
        )}

        {status === 'invalid' && (
          <p className="status-message invalid" role="status">
            <span aria-hidden="true">❌</span> Invalid Sudoku! Conflicts found.
          </p>
        )}
      </section>
    </main>
  )
}

export default App
