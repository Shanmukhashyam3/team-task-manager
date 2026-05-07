import { useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"

function Login() {

  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })

  const handleSubmit = async (e) => {

    e.preventDefault()

    try {

      const response = await axios.post(
        "http://127.0.0.1:8000/login",
        formData
      )

      alert(response.data.message)

      // Save user in localStorage

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      )

      // Redirect to tasks page

      navigate("/tasks")

    } catch (error) {

      console.log(error)

      alert("Login Failed")
    }
  }

  return (

    <div className="flex justify-center items-center min-h-screen bg-gray-100">

      <div className="bg-white p-8 rounded-2xl shadow-lg w-96">

        <h1 className="text-3xl font-bold text-center mb-6">
          Login
        </h1>

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Email"
            className="w-full border p-3 rounded-lg mb-4"
            onChange={(e)=>
              setFormData({
                ...formData,
                email:e.target.value
              })
            }
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full border p-3 rounded-lg mb-4"
            onChange={(e)=>
              setFormData({
                ...formData,
                password:e.target.value
              })
            }
          />

          <button
            type="submit"
            className="w-full bg-green-500 text-white p-3 rounded-lg hover:bg-green-600"
          >
            Login
          </button>

        </form>

      </div>

    </div>
  )
}

export default Login