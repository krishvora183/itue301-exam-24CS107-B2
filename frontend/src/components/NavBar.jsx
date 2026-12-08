import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  return <header className="top"><nav aria-label="Main navigation">
    <Link className="brand" to="/"><span aria-hidden="true">↗</span> SwiftParcel</Link>
    <div className="nav-links">
      {token && role === 'customer' && <>
        <NavLink to="/book">Book parcel</NavLink>
        <NavLink to="/my-parcels">My parcels</NavLink>
      </>}
      {token && role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
      {token && <button className="outline" onClick={() => { logout(); navigate('/'); }}>Sign out</button>}
    </div>
  </nav></header>;
}
