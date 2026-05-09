function Footer() {
  return (
    <footer className='glass-panel my-10 grid grid-cols-1 gap-6 rounded-3xl p-6 md:grid-cols-4'>
        <div>
          <h3 className='font-semibold'>Morocco AI</h3>
          <p className='mt-2 text-sm text-muted-foreground'>Premium cinematic tourism platform for modern travelers.</p>
        </div>
        <div>
          <h4 className='font-medium'>Explore</h4>
          <ul className='mt-2 space-y-1 text-sm text-muted-foreground'>
            <li>AI Planner</li>
            <li>Morocco Map</li>
            <li>Dashboard</li>
          </ul>
        </div>
        <div>
          <h4 className='font-medium'>Resources</h4>
          <ul className='mt-2 space-y-1 text-sm text-muted-foreground'>
            <li>Travel times</li>
            <li>Luxury stays</li>
            <li>Cultural tips</li>
          </ul>
        </div>
        <div>
          <h4 className='font-medium'>Newsletter</h4>
          <p className='mt-2 text-sm text-muted-foreground'>Get monthly curated Morocco route ideas.</p>
        </div>
    </footer>
  )
}

export default Footer