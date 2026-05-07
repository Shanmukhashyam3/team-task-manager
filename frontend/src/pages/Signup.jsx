import { useState } from "react"
import axios from "axios"

function Signup() {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "member"
  })

  const handleSubmit = async (e) => {

    e.preventDefault()

    try {

      const response = await axios.post(
        "http://127.0.0.1:8000/signup",
        formData
      )

      alert(response.data.message)

    } catch (error) {

      console.log(error)

      alert("Signup Failed")
    }
  }

  return (

    <div className="flex justify-center items-center min-h-screen bg-gray-100">

      <div className="bg-white p-8 rounded-2xl shadow-lg w-96">

        <h1 className="text-3xl font-bold text-center mb-6">
          Team Task Manager
        </h1>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Name"
            className="w-full border p-3 rounded-lg mb-4"
            onChange={(e)=>
              setFormData({
                ...formData,
                name:e.target.value
              })
            }
          />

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
            className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600"
          >
            Signup
          </button>

        </form>

      </div>

    </div>
  )
}

export default Signup