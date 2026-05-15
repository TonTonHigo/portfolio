import { useState } from 'react'
import LandingPage from './components/LandingPage'
import Game from './components/Game'

export default function App() {
  const [gameStarted, setGameStarted] = useState(false)

  return gameStarted
    ? <Game />
    : <LandingPage onPlay={() => setGameStarted(true)} />
}
