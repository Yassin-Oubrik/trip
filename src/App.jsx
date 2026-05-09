import './App.css'
import Hero from './components/custom/Hero'
import { Brain, Map, ShieldCheck, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'

function App() {
  return (
    <main className="pb-16">
      <Hero />
      <section className="mx-auto mt-8 grid max-w-7xl grid-cols-1 gap-4 px-4 md:grid-cols-4 md:px-8">
        {[
          { title: "AI Planner Reliability", text: "Automatic fallback, retries, and smart validation.", icon: ShieldCheck },
          { title: "Ask Morocco AI", text: "Concierge conversation with prompt shortcuts and guidance.", icon: Brain },
          { title: "Cinematic Mapping", text: "Interactive destination map with route storytelling.", icon: Map },
          { title: "Luxury UX", text: "Premium cards, dark mode, micro-interactions, and polish.", icon: Sparkles },
        ].map((item) => (
          <motion.div
            key={item.title}
            whileHover={{ y: -6 }}
            className="glass-panel p-5"
          >
            <item.icon className="h-5 w-5" />
            <h3 className="mt-4 font-semibold">{item.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
          </motion.div>
        ))}
      </section>
    </main>
  )
}

export default App
