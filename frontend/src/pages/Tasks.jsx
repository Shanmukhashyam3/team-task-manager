import { useEffect, useState } from "react"
import axios from "axios"

import toast, {
  Toaster
} from "react-hot-toast"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from "recharts"

function Tasks() {

  // Load cached tasks first

  const [tasks, setTasks] = useState(
    JSON.parse(localStorage.getItem("tasks")) || []
  )

  // Loading state

  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState("")

  const [filterStatus, setFilterStatus] = useState("All")

  const [sortType, setSortType] = useState("")

  const [editingTaskId, setEditingTaskId] = useState(null)

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  )

  const [formData, setFormData] = useState({
    title: "",
    status: "",
    priority: "",
    due_date: "",
    assigned_to: ""
  })

  // Dashboard statistics

  const totalTasks = tasks.length

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length

  const pendingTasks = tasks.filter(
    (task) => task.status !== "Completed"
  ).length

  // Kanban lists

  const pendingList = tasks.filter(
    (task) => task.status === "Pending"
  )

  const progressList = tasks.filter(
    (task) => task.status === "In Progress"
  )

  const completedList = tasks.filter(
    (task) => task.status === "Completed"
  )

  // Chart data

  const chartData = [

    {
      name: "Completed",
      value: completedTasks
    },

    {
      name: "Pending",
      value: pendingTasks
    }
  ]

  // Filter + Sort tasks

  const filteredTasks = tasks

    .filter((task) => {

      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesStatus =
        filterStatus === "All"
          ? true
          : task.status === filterStatus

      return matchesSearch && matchesStatus
    })

    .sort((a, b) => {

      // Sort by Due Date

      if (sortType === "due_date") {

        return (
          new Date(a.due_date) -
          new Date(b.due_date)
        )
      }

      // Sort by Priority

      if (sortType === "priority") {

        const priorityOrder = {
          High: 1,
          Medium: 2,
          Low: 3
        }

        return (
          priorityOrder[a.priority] -
          priorityOrder[b.priority]
        )
      }

      // Sort by Status

      if (sortType === "status") {

        return a.status.localeCompare(b.status)
      }

      return 0
    })

  // Fetch tasks

  const fetchTasks = async () => {

    try {

      setLoading(true)

      const response = await axios.get(
        "http://127.0.0.1:8000/tasks"
      )

      setTasks(response.data)

    } catch (error) {

      console.log(error)

      toast.error("Failed to fetch tasks")

    } finally {

      setLoading(false)
    }
  }

  // Create or Update task

  const handleSubmit = async (e) => {

    e.preventDefault()

    try {

      // UPDATE TASK

      if (editingTaskId) {

        await axios.put(
          `http://127.0.0.1:8000/tasks/${editingTaskId}`,
          {
            ...formData,
            assigned_to: Number(formData.assigned_to)
          }
        )

        toast.success("Task Updated")

        setEditingTaskId(null)
      }

      // CREATE TASK

      else {

        await axios.post(
          "http://127.0.0.1:8000/tasks",
          {
            ...formData,
            assigned_to: Number(formData.assigned_to)
          }
        )

        toast.success("Task Created")
      }

      // Reset form

      setFormData({
        title: "",
        status: "",
        priority: "",
        due_date: "",
        assigned_to: ""
      })

      fetchTasks()

    } catch (error) {

      console.log(error)

      toast.error("Operation Failed")
    }
  }

  // Delete task

  const deleteTask = async (id) => {

    try {

      await axios.delete(
        `http://127.0.0.1:8000/tasks/${id}`
      )

      toast.success("Task Deleted")

      fetchTasks()

    } catch (error) {

      console.log(error)

      toast.error("Delete Failed")
    }
  }

  // Complete task

  const updateStatus = async (task) => {

    try {

      await axios.put(
        `http://127.0.0.1:8000/tasks/${task.id}`,
        {
          title: task.title,
          status: "Completed",
          priority: task.priority,
          due_date: task.due_date,
          assigned_to: task.assigned_to
        }
      )

      toast.success("Task Updated")

      fetchTasks()

    } catch (error) {

      console.log(error)

      toast.error("Update Failed")
    }
  }

  // Edit task

  const editTask = (task) => {

    setFormData({
      title: task.title,
      status: task.status,
      priority: task.priority,
      due_date: task.due_date,
      assigned_to: task.assigned_to
    })

    setEditingTaskId(task.id)
  }

  // Initial fetch

  useEffect(() => {

    fetchTasks()

  }, [])

  // Save theme

  useEffect(() => {

    if (darkMode) {

      localStorage.setItem("theme", "dark")

    } else {

      localStorage.setItem("theme", "light")
    }

  }, [darkMode])

  // Save tasks locally

  useEffect(() => {

    localStorage.setItem(
      "tasks",
      JSON.stringify(tasks)
    )

  }, [tasks])

  return (

    <div className="flex">

      {/* Toast Notifications */}

      <Toaster position="top-right" />

      {/* Sidebar */}

      <div
        className={
          darkMode
            ? "w-64 min-h-screen bg-gray-950 text-white p-6"
            : "w-64 min-h-screen bg-blue-600 text-white p-6"
        }
      >

        <h1 className="text-3xl font-bold mb-10">
          TaskFlow
        </h1>

        <ul className="space-y-6 text-lg">

          <li className="hover:text-gray-300 cursor-pointer">
            Dashboard
          </li>

          <li className="hover:text-gray-300 cursor-pointer">
            Tasks
          </li>

          <li className="hover:text-gray-300 cursor-pointer">
            Analytics
          </li>

          <li className="hover:text-gray-300 cursor-pointer">
            Settings
          </li>

        </ul>

      </div>

      {/* Main Content */}

      <div
        className={
          darkMode
            ? "flex-1 min-h-screen bg-gray-900 text-white p-10"
            : "flex-1 min-h-screen bg-gray-100 p-10"
        }
      >

        {/* Top Buttons */}

        <div className="flex justify-end items-center mb-6">

          {/* Dark Mode */}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 mr-4"
          >
            {
              darkMode
                ? "Light Mode"
                : "Dark Mode"
            }
          </button>

          {/* Logout */}

          <button
            onClick={() => {

              localStorage.removeItem("user")

              window.location.href = "/login"
            }}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            Logout
          </button>

        </div>

        {/* Title */}

        <h1 className="text-4xl font-bold text-center mb-10">
          Task Dashboard
        </h1>

        {/* Dashboard Cards */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

          <div className="bg-blue-500 text-white p-6 rounded-2xl shadow-lg">

            <h2 className="text-2xl font-bold">
              Total Tasks
            </h2>

            <p className="text-4xl mt-4">
              {totalTasks}
            </p>

          </div>

          <div className="bg-green-500 text-white p-6 rounded-2xl shadow-lg">

            <h2 className="text-2xl font-bold">
              Completed
            </h2>

            <p className="text-4xl mt-4">
              {completedTasks}
            </p>

          </div>

          <div className="bg-yellow-500 text-white p-6 rounded-2xl shadow-lg">

            <h2 className="text-2xl font-bold">
              Pending
            </h2>

            <p className="text-4xl mt-4">
              {pendingTasks}
            </p>

          </div>

        </div>

        {/* Task Progress Chart */}

        <div
          className={`${
            darkMode ? "bg-gray-800" : "bg-white"
          } p-6 rounded-2xl shadow-lg mb-10`}
        >

          <h2 className="text-2xl font-bold mb-6 text-center">
            Task Progress
          </h2>

          <div className="flex justify-center">

            <PieChart width={400} height={300}>

              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label
              >

                <Cell fill="#22c55e" />
                <Cell fill="#f59e0b" />

              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>

          </div>

        </div>

        {/* Search + Filter */}

        <div className="flex flex-col md:flex-row gap-4 mb-6">

          <input
            type="text"
            placeholder="Search tasks..."
            className="flex-1 border p-3 rounded-lg text-black"
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border p-3 rounded-lg text-black"
            onChange={(e) => setFilterStatus(e.target.value)}
          >

            <option value="All">
              All
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Completed">
              Completed
            </option>

          </select>

        </div>

        {/* Sort */}

        <div className="mb-10">

          <select
            className="border p-3 rounded-lg text-black"
            onChange={(e) => setSortType(e.target.value)}
          >

            <option value="">
              Sort Tasks
            </option>

            <option value="due_date">
              Sort by Due Date
            </option>

            <option value="priority">
              Sort by Priority
            </option>

            <option value="status">
              Sort by Status
            </option>

          </select>

        </div>

        {/* Kanban Board */}

        <div className="mb-12">

          <h2 className="text-3xl font-bold mb-6">
            Kanban Board
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Pending */}

            <div
              className={`${
                darkMode ? "bg-gray-800" : "bg-white"
              } p-4 rounded-2xl shadow-lg`}
            >

              <h3 className="text-xl font-bold mb-4 text-orange-500">
                Pending
              </h3>

              <div className="space-y-4">

                {
                  pendingList.map((task) => (

                    <div
                      key={task.id}
                      className="bg-orange-100 text-black p-4 rounded-xl"
                    >

                      <h4 className="font-bold">
                        {task.title}
                      </h4>

                      <p className="text-sm">
                        {task.priority}
                      </p>

                    </div>
                  ))
                }

              </div>

            </div>

            {/* In Progress */}

            <div
              className={`${
                darkMode ? "bg-gray-800" : "bg-white"
              } p-4 rounded-2xl shadow-lg`}
            >

              <h3 className="text-xl font-bold mb-4 text-blue-500">
                In Progress
              </h3>

              <div className="space-y-4">

                {
                  progressList.map((task) => (

                    <div
                      key={task.id}
                      className="bg-blue-100 text-black p-4 rounded-xl"
                    >

                      <h4 className="font-bold">
                        {task.title}
                      </h4>

                      <p className="text-sm">
                        {task.priority}
                      </p>

                    </div>
                  ))
                }

              </div>

            </div>

            {/* Completed */}

            <div
              className={`${
                darkMode ? "bg-gray-800" : "bg-white"
              } p-4 rounded-2xl shadow-lg`}
            >

              <h3 className="text-xl font-bold mb-4 text-green-500">
                Completed
              </h3>

              <div className="space-y-4">

                {
                  completedList.map((task) => (

                    <div
                      key={task.id}
                      className="bg-green-100 text-black p-4 rounded-xl"
                    >

                      <h4 className="font-bold">
                        {task.title}
                      </h4>

                      <p className="text-sm">
                        {task.priority}
                      </p>

                    </div>
                  ))
                }

              </div>

            </div>

          </div>

        </div>

        {/* Create Task Form */}

        <div
          className={`${
            darkMode ? "bg-gray-800" : "bg-white"
          } p-6 rounded-2xl shadow-lg max-w-md mx-auto mb-10`}
        >

          <h2 className="text-2xl font-semibold mb-4">

            {
              editingTaskId
                ? "Edit Task"
                : "Create Task"
            }

          </h2>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              value={formData.title}
              placeholder="Task Title"
              className="w-full border p-3 rounded-lg mb-4 text-black"
              onChange={(e)=>
                setFormData({
                  ...formData,
                  title:e.target.value
                })
              }
            />

            <input
              type="text"
              value={formData.status}
              placeholder="Status"
              className="w-full border p-3 rounded-lg mb-4 text-black"
              onChange={(e)=>
                setFormData({
                  ...formData,
                  status:e.target.value
                })
              }
            />

            <select
              value={formData.priority}
              className="w-full border p-3 rounded-lg mb-4 text-black"
              onChange={(e)=>
                setFormData({
                  ...formData,
                  priority:e.target.value
                })
              }
            >

              <option value="">
                Select Priority
              </option>

              <option value="High">
                High
              </option>

              <option value="Medium">
                Medium
              </option>

              <option value="Low">
                Low
              </option>

            </select>

            <input
              type="date"
              value={formData.due_date}
              className="w-full border p-3 rounded-lg mb-4 text-black"
              onChange={(e)=>
                setFormData({
                  ...formData,
                  due_date:e.target.value
                })
              }
            />

            <input
              type="number"
              value={formData.assigned_to}
              placeholder="Assigned User ID"
              className="w-full border p-3 rounded-lg mb-4 text-black"
              onChange={(e)=>
                setFormData({
                  ...formData,
                  assigned_to:e.target.value
                })
              }
            />

            <button
              type="submit"
              className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600"
            >

              {
                editingTaskId
                  ? "Update Task"
                  : "Create Task"
              }

            </button>

          </form>

        </div>

        {/* Loading Spinner */}

        {
          loading && (

            <div className="flex justify-center items-center mb-10">

              <div
                className="
                  animate-spin
                  rounded-full
                  h-16
                  w-16
                  border-t-4
                  border-blue-500
                "
              >
              </div>

            </div>
          )
        }

        {/* Task Cards */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {
            filteredTasks.map((task) => {

              const isOverdue =

                new Date(task.due_date) < new Date()

                &&

                task.status !== "Completed"

              return (

                <div
                  key={task.id}
                  className={`

                    ${
                      darkMode ? "bg-gray-800" : "bg-white"
                    }

                    ${
                      isOverdue
                        ? "border-4 border-red-500"
                        : ""
                    }

                    p-6 rounded-2xl shadow-lg
                  `}
                >

                  <h2 className="text-2xl font-bold mb-3">
                    {task.title}
                  </h2>

                  <div className="mb-2">

                    <span className="font-semibold">
                      Status:
                    </span>

                    {" "}

                    <span
                      className={
                        task.status === "Completed"
                          ? "bg-green-500 text-white px-3 py-1 rounded-full text-sm"
                          : "bg-orange-500 text-white px-3 py-1 rounded-full text-sm"
                      }
                    >
                      {task.status}
                    </span>

                  </div>

                  <div className="mb-2">

                    <span className="font-semibold">
                      Priority:
                    </span>

                    {" "}

                    <span
                      className={
                        task.priority === "High"
                          ? "bg-red-500 text-white px-3 py-1 rounded-full text-sm"
                          : task.priority === "Medium"
                          ? "bg-yellow-500 text-white px-3 py-1 rounded-full text-sm"
                          : "bg-green-500 text-white px-3 py-1 rounded-full text-sm"
                      }
                    >
                      {task.priority}
                    </span>

                  </div>

                  <p className="mb-2">

                    <span className="font-semibold">
                      Due Date:
                    </span>

                    {" "}
                    {task.due_date}

                  </p>

                  {
                    isOverdue && (

                      <div className="mt-3">

                        <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm">

                          Overdue

                        </span>

                      </div>
                    )
                  }

                  <p className="mt-3">

                    <span className="font-semibold">
                      Assigned To:
                    </span>

                    {" "}
                    {task.assigned_to}

                  </p>

                  <div className="flex gap-2 mt-4 flex-wrap">

                    <button
                      onClick={() => editTask(task)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                    >
                      Delete
                    </button>

                    <button
                      onClick={() => updateStatus(task)}
                      className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                    >
                      Complete
                    </button>

                  </div>

                </div>
              )
            })
          }

        </div>

      </div>

    </div>
  )
}

export default Tasks