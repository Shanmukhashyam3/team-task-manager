import { BrowserRouter, Routes, Route, Link } from "react-router-dom"

import Signup from "./pages/Signup"
import Login from "./pages/Login"
import Tasks from "./pages/Tasks"

import ProtectedRoute from "./components/ProtectedRoute"

function App() {

  return (

    <BrowserRouter>

      {/* Navbar */}

      <div className="flex gap-6 bg-gray-800 p-4 text-white">

        <Link to="/">Signup</Link>

        <Link to="/login">Login</Link>

        <Link to="/tasks">Tasks</Link>

      </div>

      {/* Routes */}

      <Routes>

        <Route
          path="/"
          element={<Signup />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  )
}

export default App