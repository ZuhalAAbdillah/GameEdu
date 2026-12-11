import { Outlet } from 'react-router-dom';

export default function ArenaLayout() {
  return (
    <div className="arena-root">
      <Outlet />
    </div>
  );
}
