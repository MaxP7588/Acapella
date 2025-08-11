import './TopBar.css';

interface TopBarProps {
  onToggleSidebar: () => void
  sidebarCollapsed: boolean
}

export default function TopBar({ onToggleSidebar, sidebarCollapsed }: TopBarProps) {
  return (
    <div className="topbar">
      <div className="left">
        <button className="icon" onClick={onToggleSidebar}>
          {sidebarCollapsed ? '☰' : '✕'}
        </button>
        <span className="title">Acapella</span>
      </div>
      <div className="right">
        <button className="icon">🔍</button>
        <button className="icon">👤</button>
      </div>
    </div>
  )
}
