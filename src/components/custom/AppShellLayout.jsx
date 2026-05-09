import { Outlet } from "react-router-dom";
import { useState } from "react";
import AppSidebar from "./AppSidebar";

function AppShellLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-[1600px]">
        <AppSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        <main className="w-full px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppShellLayout;

