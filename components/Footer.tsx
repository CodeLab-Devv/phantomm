export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-obsidian py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-graphite border border-white/15 flex items-center justify-center p-1">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                        <polygon points="12,18 35,32 24,45" fill="#FFFFFF"/>
                        <polygon points="88,18 65,32 76,45" fill="#A1A1AA"/>
                        <circle cx="50" cy="52" r="30" fill="#E4E4E7"/>
                        <polygon points="32,46 45,52 35,58" fill="#09090B"/>
                        <polygon points="68,46 55,52 65,58" fill="#09090B"/>
                    </svg>
                </div>
                <span className="font-display font-bold text-xl tracking-wider text-white">PHANTOMM</span>
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-xs font-medium text-silver">
                <a href="#home" className="hover:text-white transition-colors">Home</a>
                <a href="#about" className="hover:text-white transition-colors">About</a>
                <a href="#roster" className="hover:text-white transition-colors">Roster</a>
                <a href="https://discord.gg/QpjPCpvqXv" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Discord</a>
            </div>

            <div className="text-xs text-silver/60">
                &copy; 2026 PHANTOMM FiveM Competitive. All rights reserved.
            </div>
        </div>
    </footer>
  );
}
