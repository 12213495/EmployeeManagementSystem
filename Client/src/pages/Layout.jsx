import { Outlet } from "react-router-dom"
import Sidebar from "../components/Sidebar"


const Layout = () => {
  return (
    <div className="flex h-screen bg linear-gradient-to-r from-blue-500 to-purple-500">

       <Sidebar />
    <main className="flex-1 autoflow-y-auto p-5">
        <div className="container mx-auto">
            <Outlet />
        </div>
    </main>
    </div>
  )
}

export default Layout