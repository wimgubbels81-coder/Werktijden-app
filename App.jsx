
import { useState, useEffect } from 'react'

export default function App() {
  const [activiteiten, setActiviteiten] = useState(() => {
    const saved = localStorage.getItem('activiteiten')
    return saved ? JSON.parse(saved) : []
  })

  const [huidige, setHuidige] = useState(null)
  const [dagStart, setDagStart] = useState(null)
  const [dagStop, setDagStop] = useState(null)

  const machines = [
    { naam: "Graafmachine", aanbouwdelen: ["Sorteergrijper", "Breekhamer"] },
    { naam: "Shovel", aanbouwdelen: ["Puinbak", "Veegborstel"] },
    { naam: "Mini-kraan", aanbouwdelen: ["Grondboor"] }
  ]

  const [form, setForm] = useState({
    taak: "",
    klant: "",
    locatie: "",
    machine: null,
    aanbouwdelen: []
  })

  useEffect(() => {
    localStorage.setItem('activiteiten', JSON.stringify(activiteiten))
  }, [activiteiten])

  const startDag = () => {
    setDagStart(new Date())
    setDagStop(null)
  }

  const stopDag = () => {
    setDagStop(new Date())
  }

  const berekenUren = (start, stop) => {
    if (!stop) return 0
    return (new Date(stop) - new Date(start)) / 1000 / 3600
  }

  const formatUren = (u) => {
    const uren = Math.floor(u)
    const minuten = Math.round((u - uren) * 60)
    return `${uren}u ${minuten}m`
  }

  const startTijd = () => {
    if (!form.taak || !form.machine) return
    if (huidige) stopTijd()

    const nieuwe = {
      id: Date.now(),
      datum: new Date().toISOString().split("T")[0],
      ...form,
      start: new Date(),
      stop: null
    }

    setHuidige(nieuwe)
    setActiviteiten(prev => [...prev, nieuwe])
    setForm({ taak:"", klant:"", locatie:"", machine:null, aanbouwdelen:[] })
  }

  const stopTijd = () => {
    if (!huidige) return
    const nu = new Date()

    setActiviteiten(prev =>
      prev.map(a => a.id === huidige.id ? { ...a, stop: nu } : a)
    )

    setHuidige(null)
  }

  const exportCSV = () => {
    const rows = [["Datum","Taak","Klant","Locatie","Machine","Aanbouwdelen","Start","Stop","Uren"]]

    activiteiten.forEach(a => {
      if (!a.stop) return
      rows.push([
        a.datum,
        a.taak,
        a.klant,
        a.locatie,
        a.machine.naam,
        a.aanbouwdelen.join(" | "),
        new Date(a.start).toLocaleString(),
        new Date(a.stop).toLocaleString(),
        berekenUren(a.start,a.stop).toFixed(2)
      ])
    })

    const csv = "data:text/csv;charset=utf-8," + rows.map(r=>r.join(",")).join("\n")
    const link = document.createElement("a")
    link.href = encodeURI(csv)
    link.download = "werktijden_export.csv"
    link.click()
  }

  return (
    <div style={{maxWidth:500, margin:"auto", padding:20, fontFamily:"Arial"}}>
      <h2>Werktijden App</h2>

      <h3>Dienst</h3>
      <button onClick={startDag}>Start dienst</button>
      <button onClick={stopDag}>Stop dienst</button>

      <h3>Nieuwe taak</h3>
      <input placeholder="Werkzaamheden" value={form.taak} onChange={e=>setForm({...form, taak:e.target.value})} />
      <input placeholder="Klant" value={form.klant} onChange={e=>setForm({...form, klant:e.target.value})} />
      <input placeholder="Locatie" value={form.locatie} onChange={e=>setForm({...form, locatie:e.target.value})} />

      <div>
        {machines.map(m=>(
          <button key={m.naam} onClick={()=>setForm({...form, machine:m, aanbouwdelen:[]})}>
            {m.naam}
          </button>
        ))}
      </div>

      {form.machine && (
        <div>
          {form.machine.aanbouwdelen.map(a=>(
            <button key={a} onClick={()=>{
              setForm({
                ...form,
                aanbouwdelen: form.aanbouwdelen.includes(a)
                  ? form.aanbouwdelen.filter(x=>x!==a)
                  : [...form.aanbouwdelen,a]
              })
            }}>
              {a}
            </button>
          ))}
        </div>
      )}

      <br/>
      <button onClick={startTijd}>Start werk</button>
      <button onClick={stopTijd}>Stop werk</button>
      <br/><br/>
      <button onClick={exportCSV}>Export naar Excel</button>
    </div>
  )
}
