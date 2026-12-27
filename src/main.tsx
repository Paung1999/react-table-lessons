import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Lesson1Basic } from './lessons/Lesson1Basic'
import { Lesson2Filter } from './lessons/Lesson2Filter'
import { Lesson3TanStack } from './lessons/Lesson3TanStack'
import { Lesson4Locations } from './lessons/Lesson4Locations'
import { Lesson5Server } from './lessons/Lesson5Server'
import './styles.css'
import { Lesson6SelectColumns } from './lessons/Lesson6SelectColumn'

const lessons = [
  { title: '1. Basic table', Component: Lesson1Basic },
  { title: '2. Filter, sort, pages by hand', Component: Lesson2Filter },
  { title: '3. TanStack Table', Component: Lesson3TanStack },
  { title: '4. 10,000 rows + select', Component: Lesson4Locations },
  { title: '5. Server-side', Component: Lesson5Server },
  { title: '6. TanStack Select Column', Component: Lesson6SelectColumns},
]

function App() {
  const [index, setIndex] = useState(0)
  const { title, Component } = lessons[index]
  return (
    <main>
      <nav>
        {lessons.map((lesson, i) => (
          <button
            key={lesson.title}
            aria-current={i === index ? 'page' : undefined}
            onClick={() => setIndex(i)}
          >
            {lesson.title}
          </button>
        ))}
      </nav>
      <h1>{title}</h1>
      <Component />
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
