import './Sidebar.css';

interface SidebarProps {
  collapsed: boolean
}

export default function Sidebar({ collapsed }: SidebarProps) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {!collapsed && (
        <>
          <div className="brand">Acapella</div>
          <nav className="nav">
            <button className="nav-item active">Files</button>
            <button className="nav-item">Settings</button>
            <button className="nav-item">Admin</button>
          </nav>
        </>
      )}
    </aside>
  )
}
