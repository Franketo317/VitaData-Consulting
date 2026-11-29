import { AppProvider } from './store/AppProvider'
import { AppShell } from './components/layout/AppShell'
import { useHashRoute } from './lib/useHashRoute'
import { Dashboard } from './pages/Dashboard'
import { Citas } from './pages/Citas'
import { Triaje } from './pages/Triaje'
import { Pacientes } from './pages/Pacientes'
import { Programacion } from './pages/Programacion'
import { Consultas } from './pages/Consultas'
import { Referencias } from './pages/Referencias'
import { Infracciones } from './pages/Infracciones'

const PAGES = {
  dashboard: Dashboard,
  citas: Citas,
  triaje: Triaje,
  pacientes: Pacientes,
  programacion: Programacion,
  consultas: Consultas,
  referencias: Referencias,
  infracciones: Infracciones,
}

function App() {
  const [route, navigate] = useHashRoute()
  const Page = PAGES[route] ?? Dashboard

  return (
    <AppProvider>
      <AppShell route={route} navigate={navigate}>
        <div key={route} className="animate-fade-in">
          <Page navigate={navigate} />
        </div>
      </AppShell>
    </AppProvider>
  )
}

export default App
