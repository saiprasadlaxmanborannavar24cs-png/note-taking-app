
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  //AUTHENTICATION STATES

  //getting saved token and user when page loads
  const [token, setToken] = useState(
    () => localStorage.getItem('token') || ''
  )

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })

  //login or register mode
  const [authMode, setAuthMode] = useState('login')

  //authentication form states
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  // READ: Fetch all notes
  useEffect(() => {

    //if user is not logged in, don't fetch notes
    if (!token) {
      setNotes([])
      setLoading(false)
      return
    }

    const fetchNotes = async () => {
      try {
        setLoading(true)

        const response = await fetch(
          'http://localhost:4001/api/v1/noteapp/get-note',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch notes')
        }

        if (!Array.isArray(data)) {
          throw new Error('Invalid response from server')
        }

        setNotes(data)
        setError('')

      } catch (error) {
        console.log('Error:', error)
        setError(error.message || 'Unable to load notes.')

      } finally {
        setLoading(false)
      }
    }

    fetchNotes()

  }, [token])

  //REGISTER AND LOGIN
  const handleAuthSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')
    setAuthLoading(true)

    const isRegistering = authMode === 'register'

    const url = isRegistering
      ? 'http://localhost:4001/api/v1/auth/register'
      : 'http://localhost:4001/api/v1/auth/login'

    const requestBody = isRegistering
      ? { name, email, password }
      : { email, password }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Authentication failed')
      }

      //after successful registration, switch to login
      if (isRegistering) {
        setAuthMode('login')
        setName('')
        setPassword('')

        setSuccess('Registration successful! Please login now.')
      }

      //after successful login, save token and user
      else {
        localStorage.setItem('token', result.token)
        localStorage.setItem('user', JSON.stringify(result.user))

        setToken(result.token)
        setUser(result.user)

        setEmail('')
        setPassword('')

        setSuccess('Login successful!')
      }

    } catch (error) {
      console.log('Authentication error:', error)
      setError(error.message || 'Something went wrong.')

    } finally {
      setAuthLoading(false)
    }
  }

  //LOGOUT
  const handleLogout = () => {

    //removing saved login information
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    //clearing states
    setToken('')
    setUser(null)
    setNotes([])
    setTitle('')
    setContent('')
    setEditingId(null)
    setSearch('')
    setError('')
    setSuccess('')
    setPassword('')
    setEmail('')
    setName('')
    setAuthMode('login')
  }

  // CREATE and UPDATE
  const handleSubmit = async (event) => {
    event.preventDefault()

    //clearing previous messages
    setError('')
    setSuccess('')

    const isEditing = editingId !== null

    const url = isEditing
      ? `http://localhost:4001/api/v1/noteapp/update-note/${editingId}`
      : 'http://localhost:4001/api/v1/noteapp/create-note'

    try {
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      })

      const result = await response.json()

      //checking whether request was successful
      if (!response.ok) {
        throw new Error(result.message || 'Operation failed')
      }

      if (isEditing) {
        setNotes((previousNotes) =>
          previousNotes.map((note) =>
            note._id === editingId ? result : note
          )
        )

        setSuccess('Note updated successfully!')

      } else {
        setNotes((previousNotes) => [result, ...previousNotes])

        setSuccess('Note created successfully!')
      }

      setTitle('')
      setContent('')
      setEditingId(null)

    } catch (error) {
      console.log('Error:', error)

      //displaying backend error message in React
      setError(error.message || 'Something went wrong.')
    }
  }

  // EDIT
  const handleEdit = (note) => {
    setTitle(note.title)
    setContent(note.content)
    setEditingId(note._id)
    setError('')
    setSuccess('')
  }

  // CANCEL EDITING
  const handleCancel = () => {
    setTitle('')
    setContent('')
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  // DELETE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this note?'
    )

    if (!confirmDelete) {
      return
    }

    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `http://localhost:4001/api/v1/noteapp/delete-note/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Delete failed')
      }

      setNotes((previousNotes) =>
        previousNotes.filter((note) => note._id !== id)
      )

      if (editingId === id) {
        handleCancel()
      }

      setSuccess('Note deleted successfully!')

    } catch (error) {
      console.log('Error:', error)
      setError(error.message || 'Unable to delete note.')
    }
  }

  // SEARCH
  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(search.toLowerCase()) ||
    note.content.toLowerCase().includes(search.toLowerCase())
  )

  //SHOW LOGIN OR REGISTER PAGE IF USER IS NOT LOGGED IN
  if (!token) {
    return (
      <div className="container">

        <h1>My Note Taking App</h1>

        <h2>
          {authMode === 'login' ? 'Login' : 'Create Account'}
        </h2>

        {/* REGISTER AND LOGIN FORM */}
        <form className="note-form" onSubmit={handleAuthSubmit}>

          {authMode === 'register' && (
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />

          <button
            className="submit-btn"
            type="submit"
            disabled={authLoading}
          >
            {authLoading
              ? 'Please wait...'
              : authMode === 'login'
                ? 'Login'
                : 'Register'}
          </button>

        </form>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {success && (
          <p className="success-message">{success}</p>
        )}

        <p>
          {authMode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}
        </p>

        <button
          type="button"
          className="cancel-btn"
          onClick={() => {
            setAuthMode(
              authMode === 'login' ? 'register' : 'login'
            )
            setError('')
            setSuccess('')
          }}
        >
          {authMode === 'login' ? 'Register here' : 'Login here'}
        </button>

      </div>
    )
  }

  //MAIN NOTE APP AFTER LOGIN
  return (
    <div className="container">

      <h1>My Note Taking App</h1>

      {/* LOGGED-IN USER DETAILS */}
      <div>
        <p>Welcome, {user?.name}!</p>

        <button
          type="button"
          className="cancel-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      {/* CREATE AND UPDATE FORM */}
      <form className="note-form" onSubmit={handleSubmit}>

        <input
          type="text"
          placeholder="Enter note title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />

        <textarea
          placeholder="Enter note content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
        />

        <button className="submit-btn" type="submit">
          {editingId ? 'Update Note' : 'Create Note'}
        </button>

        {editingId && (
          <button
            className="cancel-btn"
            type="button"
            onClick={handleCancel}
          >
            Cancel
          </button>
        )}

      </form>

      {/* DISPLAY SUCCESS AND ERROR MESSAGES */}
      {error && (
        <p className="error-message">{error}</p>
      )}

      {success && (
        <p className="success-message">{success}</p>
      )}

      <h2>My Notes</h2>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search notes by title or content..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {/* DISPLAY NOTES */}
      <div className="notes-container">

        {loading ? (
          <p>Loading notes...</p>
        ) : error && notes.length === 0 ? (
          <p>Unable to display notes.</p>
        ) : (
          <>
            {filteredNotes.map((note) => (

              <div className="note-card" key={note._id}>

                <h3>{note.title}</h3>

                <p>{note.content}</p>

                <button
                  className="edit-btn"
                  onClick={() => handleEdit(note)}
                >
                  Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => handleDelete(note._id)}
                >
                  Delete
                </button>

              </div>

            ))}

            {filteredNotes.length === 0 && (
              <p>No notes found.</p>
            )}
          </>
        )}

      </div>

    </div>
  )
}

export default App
